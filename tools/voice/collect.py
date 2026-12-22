"""Finds every line the game can say and writes tools/voice/lines.json: who says it, the words, the mood and how to pronounce it.

    python3 tools/voice/collect.py --misaki PATH_TO_MISAKI_CLONE

Misaki (https://github.com/hexgrad/misaki, Apache-2.0) supplies the pronunciation dictionary. Run this after changing any dialogue, then record.py.
"""
import argparse, importlib, json, re, sys, types
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'src'
NAMES = [('Dylan', 'Dylan Frank'), ('Dylan', 'Dylan')]   # (first name, full name): racers who get their name said out loud

# ------------------------------------------------------------ find the lines
def literals(s):
    """Every quoted string in a piece of TypeScript."""
    return [json.loads('"' + m.group(2).replace('\\\'', "'").replace('"', '\\"') + '"') for m in re.finditer(r"(')((?:[^'\\]|\\.)*)'", s)]

def calls(src, name):
    """The argument list of each name(...) call, split at the top level."""
    for m in re.finditer(r'(?<![\w.])' + name + r'\(', src):
        i, depth, q, args, start = m.end(), 1, '', [], m.end()
        while depth:
            c = src[i]
            if q:
                if c == '\\': i += 1
                elif c == q: q = ''
            elif c in '\'"`': q = c
            elif c in '([{': depth += 1
            elif c in ')]}':
                depth -= 1
                if not depth: args.append(src[start:i])
            elif c == ',' and depth == 1: args.append(src[start:i]); start = i + 1
            i += 1
        yield [a.strip() for a in args]

def collect():
    out = {}
    def add(who, text, mood=''):
        out.setdefault((who, text), mood)
    script = (SRC / 'story/script.ts').read_text()
    for a in calls(script, 'say'):
        if a[0].startswith('w:'): continue
        mood = (literals(a[2]) or [''])[0] if len(a) > 2 else ''
        who, texts = literals(a[0]), literals(a[1])
        if not who: continue                                         # the "wrong item" answers, below
        if len(who) == 1: [add(who[0], t, mood) for t in texts]
        else: [add(w, t, mood) for w, t in zip(who, texts, strict=True)]
    for a in calls(script, 'g'): [add('sparky', t, 'point') for t in literals(a[2])]
    silly = re.search(r'const silly[^=]*= \{(.*?)\}\n', script, re.S).group(1)
    for m in re.finditer(r"(\w+): '((?:[^'\\]|\\.)*)'", silly): add(m.group(1), m.group(2).replace("\\'", "'"), 'giggle')
    for m in re.finditer(r"\bsay: '((?:[^'\\]|\\.)*)'", script): add('narrator', m.group(1).replace("\\'", "'"))
    for a, b in re.findall(r"\['(Act \w+)', '([^']+)'\]", script): add('narrator', f'{a}. {b}!')
    names = re.search(r'ITEM_NAME[^=]*= \{(.*?)\n\}', (SRC / 'story/rooms.ts').read_text(), re.S).group(1)
    for t in literals(names): add('hero', f'I have {t}!')
    race = (SRC / 'components/Race.tsx').read_text()
    for a in calls(race, 'call'): [add('announcer', t, 'cheer') for t in literals(a[0])]
    for n in '321': add('announcer', n, 'cheer')
    mini = (SRC / 'minigames/MiniGame.tsx').read_text()
    for t in re.findall(r"\w+: \['((?:[^'\\]|\\.)*)', '[\w-]+'\]", re.search(r'const HELP.*?\n\}', mini, re.S).group(0)): add('narrator', t.replace("\\'", "'"))
    for a in calls(mini, 'say'):
        who = (literals(a[1]) or ['narrator'])[0] if len(a) > 1 else 'narrator'
        if '`' not in a[0]: [add(who, t, 'cheer') for t in literals(a[0])]
    for t in literals(re.search(r'const joke = (\[.*?\])', mini).group(1)): add('hero', t, 'giggle')
    for t in re.findall(r"\['[^']+\.webp', '(\w+!)'", mini): add('narrator', t, 'cheer')
    mixed = ['orange', 'green', 'purple']
    for c in ['Red', 'Yellow', 'Blue']: add('narrator', c)
    for c in mixed:
        add('narrator', f'Can you make {c}?'); add('narrator', f'{c.capitalize()}! You did it!', 'cheer')
        [add('narrator', f"You made {c}! Now let's try for {d}.") for d in mixed if d != c]
    defaults = (SRC / 'game/defaults.ts').read_text()
    for t in re.findall(r"label: '([^']+)'", defaults): add('narrator', t)
    for n in literals(re.search(r'RACE_NUMBERS = (\[.*?\])', defaults).group(1)): add('narrator', f'Number {n}!')
    add('narrator', 'Dylan Frank!', 'cheer'); add('narrator', 'Make your racer!'); add('narrator', 'Easy races!'); add('narrator', 'Challenge races!'); add('sparky', 'Welcome back, {n}!', 'cheer')
    return out

# What a racer with any other name hears: the same line, worded so it needs no name.
NAMELESS = {
    '{n}! {n}! {n}!': 'Champion! Champion! Champion!', 'You must be {n}.': 'You must be the new racer.', 'Champion {n}!': 'Hey, champion!',
    'Garage! {full}!': 'Garage!', '{n} is in first place!': "You're in first place!", '{n} wins the race!': 'You win the race!',
}
def nameless(t):
    for k, v in NAMELESS.items(): t = t.replace(k, v)
    return t.replace(', {n}', '')

# ------------------------------------------------------------ say them right
SAY = {  # words the dictionary lacks, or gets wrong for this game
    'wind-up': 'wˈIndˌʌp', 'dino': 'dˈInO', 'snore-mobile': 'snˈɔɹmObˌil', 'ta-da': 'tə dˈɑ', 'somewhere': 'sˈʌmwˌɛɹ', "won't": 'wˈOnt', 'used': 'jˈus', 'blonde': 'blˈɑnd', 'hmph': 'hˈʌmf', 'rawr': 'ɹˈɔɹ',
    'splish': 'splˈɪʃ', 'whirrr': 'wˈɜɹ', 'quack-ster': 'kwˈækstəɹ', 'hellooooo': 'həlˈOO', 'onetwothreefourten': 'wˈʌn tˈu θɹˈi fˈɔɹ tˈɛn', 'aah': 'ˈɑː', 'ziggy': 'zˈɪɡi', 'dylan': 'dˈɪlən', 'chomp': 'ʧˈɑmp', 'oops': 'ˈuːps',
    '1': 'wˈʌn', '2': 'tˈu', '3': 'θɹˈi', '5': 'fˈIv', '7': 'sˈɛvən', '10': 'tˈɛn', '24': 'twˈɛnti fˈɔɹ', '55': 'fˈɪfti fˈIv', '77': 'sˈɛvənti sˈɛvən', '99': 'nˈInti nˈIn',
}
def dino(text):
    """Rex has no words, only growls. Longer spellings are longer growls."""
    for a, b in [('Not a snack', 'ɹˈʌ ɹə ɹˈæf'), ('Rrrraaawr', 'ɡɹˈɑ ɹˈɔɹ'), ('Rrrrawr', 'ɡɹɹˈɔɹ'), ('Rrrawr', 'ɡɹˈɔɹ'), ('Rawr', 'ɹˈɔɹ'), ('Rrr', 'ɡɹˈɜɹ'), ('rrr', 'ɡɹˈɜɹ')]: text = text.replace(a, b)
    return text
def speller(misaki):
    sys.path.insert(0, str(misaki))
    for m in ('spacy', 'torch', 'transformers', 'num2words', 'addict', 'regex'): sys.modules.setdefault(m, types.ModuleType(m))
    sys.modules['transformers'].BartForConditionalGeneration = object; sys.modules['num2words'].num2words = None; sys.modules['addict'].Dict = dict; sys.modules['regex'].compile = lambda p: p
    en = importlib.import_module('misaki.en'); lex = {b: en.Lexicon(b) for b in (False, True)}; missing = set()
    tags = {'a': 'DT', 'A': 'DT', 'the': 'DT', 'The': 'DT', 'I': 'PRP', 'in': 'IN', 'In': 'IN', 'to': 'TO', 'To': 'TO'}
    def spell(text, british=False, fixes=None):
        if re.match('R+r*(a+wr)?[ .,!?]', text) and 'Rex' not in text: return dino(text)
        say, toks, out, vowel = {**SAY, **(fixes or {})}, re.findall(r"[A-Za-z][A-Za-z'\-]*|\d+|[.,!?…—]+", text), [], None
        for w in reversed(toks):
            if not w[0].isalnum(): out.append(w); vowel = None; continue
            ps = say.get(w) or say.get(w.lower())
            if not ps:
                parts = []
                for p in reversed(w.split('-')):
                    q = say.get(p) or say.get(p.lower()) or lex[british].get_word(p, tags.get(p, 'X'), None if p == p.lower() else 0.5, en.TokenContext(future_vowel=vowel))[0]
                    if not q: missing.add(p); q = '?'
                    parts.append(q); vowel = q.lstrip('ˈˌ')[0] in en.VOWELS
                ps = ' '.join(reversed(parts))
            vowel = ps.lstrip('ˈˌ')[0] in en.VOWELS; out.append(' ' + ps)
        return ''.join(reversed(out)).strip()
    return spell, missing, en

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--misaki', required=True); a = ap.parse_args()
    sys.path.insert(0, str(Path(__file__).parent)); from cast import CAST, FIXES
    spell, missing, _ = speller(Path(a.misaki)); rows = []
    for (who, text), mood in sorted(collect().items()):
        takes = [(text, text)]
        if '{' in text: takes = [(text, nameless(text))] + sorted({(t := text.replace('{n}', f).replace('{full}', full), t) for f, full in NAMES})
        for key, words in takes: rows.append({'who': who, 'key': key, 'words': words, 'mood': mood, 'say': spell(words, CAST[who].get('british', False), next((v for k, v in FIXES.items() if k in words), None))})
    (Path(__file__).parent / 'lines.json').write_text(json.dumps(rows, ensure_ascii=False, indent=0) + '\n')
    print(len(rows), 'lines;', sum(len(r['words']) for r in rows), 'letters; not in the dictionary:', sorted(missing))
