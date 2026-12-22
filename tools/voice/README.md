# The voices

Every line in the game is a recording in `public/voice`, made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model (Apache-2.0). Nobody's device needs a voice of its own; the browser's built-in speech is only a fallback for a line with no recording.

**Changed some dialogue?** Find the lines again, then record the new ones. Unchanged lines are kept.

```sh
python3 tools/voice/collect.py --misaki PATH_TO_MISAKI
python3 tools/voice/record.py --models PATH_TO_KOKORO_FILES
```

- `cast.py`: who sounds like what (voice blend, size, pace) and how each mood changes a line. Change a character here and run `record.py`.
- `lines.json`: every line, who says it, and how it is pronounced. Fix a mispronounced word in `SAY` in `collect.py`, or in `FIXES` in `cast.py` if it is wrong in one line only.
- `NAMES` in `collect.py`: racers who are called by name. Add a brother, sister or friend and record again. Everybody else hears wording that works without a name.

You need [misaki](https://github.com/hexgrad/misaki) (a clone, for its dictionary), the two model files from the [kokoro-onnx release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0), `ffmpeg`, and `pip install numpy scipy onnxruntime`.
