"""Records every line in lines.json as a small MP3 in public/voice, and writes src/audio/clips.json so the game can find them.

    python3 tools/voice/record.py --models FOLDER [--who hero] [--only "part of a line"] [--out FOLDER]

FOLDER holds kokoro-v1.0.int8.onnx (or kokoro-v1.0.onnx) and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 (Kokoro-82M by hexgrad, Apache-2.0).
Needs: pip install numpy scipy onnxruntime, and ffmpeg. Lines already recorded with the same voice, words and mood are kept.
"""
import argparse, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from fractions import Fraction
from pathlib import Path
import numpy as np
from scipy.signal import butter, lfilter, resample_poly, sosfilt

HERE, ROOT, RATE = Path(__file__).parent, Path(__file__).resolve().parents[2], 24000
sys.path.insert(0, str(HERE)); from cast import CAST, MOOD
SOUNDS = {c: i for c, i in zip(';:,.!?', range(1, 7))} | {'—': 9, '…': 10, ' ': 16, 'A': 24, 'I': 25, 'O': 31, 'Q': 33, 'W': 39, 'Y': 41, 'ᵊ': 42, 'a': 43, 'b': 44, 'd': 46, 'f': 48, 'h': 50, 'i': 51, 'j': 52, 'k': 53, 'l': 54, 'm': 55, 'n': 56,
    'p': 58, 's': 61, 't': 62, 'u': 63, 'v': 64, 'w': 65, 'z': 68, 'ɑ': 69, 'ɐ': 70, 'ɒ': 71, 'æ': 72, 'ɔ': 76, 'ð': 81, 'ʤ': 82, 'ə': 83, 'ɛ': 86, 'ɜ': 87, 'ɡ': 92, 'ɪ': 102, 'ŋ': 112, 'θ': 119, 'ɹ': 123, 'ɾ': 125, 'ʃ': 131, 'ʧ': 133, 'ʊ': 135,
    'ʌ': 138, 'ʒ': 147, 'ʔ': 148, 'ˈ': 156, 'ˌ': 157, 'ː': 158, 'ᵻ': 177}
VERSION = 2        # raise this after changing the processing below, to record everything again

def ident(r): return hashlib.sha1(json.dumps([VERSION, r['say'], r.get('take', 0), CAST[r['who']], MOOD.get(r['mood'])], sort_keys=True).encode()).hexdigest()[:8]

def load(models):
    global SES, VOICES
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; full = Path(models) / 'kokoro-v1.0.onnx'
    SES = ort.InferenceSession(str(full if full.exists() else Path(models) / 'kokoro-v1.0.int8.onnx'), o); VOICES = np.load(Path(models) / 'voices-v1.0.bin', allow_pickle=False)

def trim(x, floor=0.012):
    e = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); on = np.flatnonzero(e > floor * max(1e-6, e.max() / 0.25))
    return x[max(0, on[0] - 1300):on[-1] + 1900] if len(on) else x

def colour(x, fx):
    n = np.arange(len(x)) / RATE
    if fx == 'robot':       # a hint of tin can, never enough to hide a word
        x = np.pad(x, (0, 1200)); n = np.arange(len(x)) / RATE; comb = lfilter([1], [1, *[0] * 131, -0.42], x)
        return 0.72 * x + 0.3 * comb + 0.1 * x * np.sin(2 * np.pi * 92 * n)
    if fx == 'stadium':     # the voice bouncing back off the far stands
        x = np.pad(x, (0, 8400)); far = sosfilt(butter(2, [350, 3200], 'band', fs=RATE, output='sos'), x)
        return x + sum(g * np.concatenate([np.zeros(d), far[:-d]]) for d, g in [(2300, 0.2), (4100, 0.13), (6700, 0.07)])
    if fx == 'engine':      # chest and rumble
        low = sosfilt(butter(2, 190, 'low', fs=RATE, output='sos'), x); return np.tanh(1.5 * (x + 0.6 * low) / max(0.2, abs(x).max())) * 0.4 * (1 + 0.06 * np.sin(2 * np.pi * 27 * n))
    if fx == 'growl':       # a dinosaur clearing his throat
        return np.tanh(3.2 * x / max(0.2, abs(x).max())) * 0.4 * (1 - 0.38 * (0.5 + 0.5 * np.sin(2 * np.pi * (31 * n + 1.5 * np.sin(2 * np.pi * 3 * n)))))
    return x

def level(x, gain):
    """Even loudness from line to line, with a soft ceiling so nothing ever crackles."""
    x = sosfilt(butter(2, 75, 'high', fs=RATE, output='sos'), x); e = np.sqrt(np.convolve(x * x, np.ones(2400) / 2400, 'same')); loud = e[e > e.max() * 0.25]
    x = x * (0.125 * gain / max(1e-6, np.sqrt(np.mean(loud ** 2)))); over = np.abs(x) > 0.6; x[over] = np.sign(x[over]) * (0.6 + 0.32 * np.tanh((np.abs(x[over]) - 0.6) / 0.32))
    k = 160; x[:k] *= np.linspace(0, 1, k); x[-k * 4:] *= np.linspace(1, 0, k * 4); return x

def talking(x): return (np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')) > 0.02).sum() / RATE

def after_warm_up(x, whole, least):
    """Left to itself the model often grunts before its first word. So everybody says "Okay." first, and this cuts it off in the silence that follows."""
    e = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); on = np.flatnonzero(e > 0.03)[0]; run = 0
    for i in range(on + 6000, len(x), 24):
        if e[i] < 0.012: run += 24; continue
        if run >= 2300:
            rest = x[i - 1900:]; return rest if least < talking(rest) < 1.25 * whole + 0.1 else None      # the whole line has to still be there
        run = 0
    return None

def perform(r):
    c = CAST[r['who']]; quick, high, loud = MOOD.get(r['mood'], (1, 1, 1)); size = Fraction(c['size'] * high).limit_denominator(60)
    # speak at a pace that comes out right once the voice has been made bigger or smaller
    def take(say):
        ids = [SOUNDS[s] for s in say]; style = sum(w * VOICES[v] for v, w in c['mix'].items())[max(len(ids) - 1, 14)].astype(np.float32)
        return SES.run(None, {'tokens': np.array([[0, *ids, 0]], np.int64), 'style': style, 'speed': np.array([c['rate'] * quick / float(size)], np.float32)})[0].astype(np.float64)
    x = take(r['say']); whole = talking(x); least = 0.93 * whole - 0.1 if re.search(r'[.,!?…]+ ', r['say']) else 0.45 * whole      # a pause inside the line is easily mistaken for the one after "Okay."
    if c.get('warm', True):
        for warm in ('ˌOkˈA. ', 'wˈʌn, tˈu. ', 'ˌOkˈA! ', 'jˈɛs. ', 'ˌOkˈA, ˌOkˈA. '):
            clean = after_warm_up(take(warm + r['say']), whole, least)
            if clean is not None: x = clean; break
        else: print('no clean start:', r['words'], flush=True)
    if size != 1: x = resample_poly(x, size.denominator, size.numerator)
    return level(colour(trim(x), c.get('fx')), loud)

def record(job):
    r, path = job; x = perform(r); tmp = f'{path}.{os.getpid()}.tmp'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-write_xing', '1', '-f', 'mp3', tmp], input=x.astype('<f4').tobytes(), check=True); os.replace(tmp, path)
    return len(x) / RATE

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--models', required=True); ap.add_argument('--who'); ap.add_argument('--only'); ap.add_argument('--lines', default=str(HERE / 'lines.json')); ap.add_argument('--out', default=str(ROOT / 'public/voice')); a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True); rows = json.loads(Path(a.lines).read_text()); clips, jobs = {}, {}
    for r in rows:
        name = f"{r['who']}-{ident(r)}"; clips.setdefault(r['who'], {})[r['key'].lower()] = name.split('-')[1]; p = out / f'{name}.mp3'
        if not p.exists() and a.who in (None, r['who']) and (not a.only or a.only.lower() in r['words'].lower()): jobs[str(p)] = r
    print(len(jobs), 'to record', flush=True); total = 0
    with ProcessPoolExecutor(os.cpu_count(), initializer=load, initargs=(a.models,)) as ex:
        for i, d in enumerate(ex.map(record, [(r, p) for p, r in jobs.items()]), 1):
            total += d
            if i % 40 == 0: print(i, flush=True)
    if a.out == str(ROOT / 'public/voice'):
        keep = {f'{w}-{i}.mp3' for w, m in clips.items() for i in m.values()}; [p.unlink() for p in out.glob('*.mp3') if p.name not in keep and not (a.who or a.only)]
        (ROOT / 'src/audio/clips.json').write_text(json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{total:.0f} seconds recorded')
