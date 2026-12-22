"""Who sounds like what. Change a voice here, then run record.py again: only the lines that changed are recorded afresh.

mix    which Kokoro voices to blend, and how much of each
size   how big the speaker is: 1 is the voice as it comes, 1.25 is a small child, 0.75 is a truck. Pitch and throat size move together, so it stays natural.
rate   how fast they talk, whatever their size
fx     a little colour on top: 'robot', 'stadium', 'engine' or 'growl'
warm   False for a voice that starts cleanly by itself (see after_warm_up in record.py)
british  use British pronunciations (needed when the mix is made of b* voices)
"""
CAST = {
    'narrator': dict(mix={'af_heart': 1}, size=1.0, rate=0.88),
    'hero': dict(mix={'af_bella': 0.5, 'af_sarah': 0.5}, size=1.22, rate=0.9),
    'sparky': dict(mix={'am_michael': 0.6, 'am_santa': 0.4}, size=0.95, rate=0.9, warm=False),
    'bolt': dict(mix={'bm_george': 1}, size=1.24, rate=0.95, fx='robot', british=True),
    'ziggy': dict(mix={'am_eric': 0.5, 'af_sky': 0.5}, size=1.22, rate=1.0, warm=False),
    'viper': dict(mix={'am_puck': 0.7, 'am_liam': 0.3}, size=0.98, rate=0.88),
    'truck': dict(mix={'am_michael': 1}, size=0.82, rate=0.84, fx='engine'),
    'rex': dict(mix={'am_onyx': 0.6, 'am_fenrir': 0.4}, size=0.6, rate=0.72, fx='growl', warm=False),
    'announcer': dict(mix={'am_fenrir': 1}, size=1.0, rate=1.0, fx='stadium', warm=False),
}
# How a mood bends a line: (faster or slower, higher or lower, louder or softer)
MOOD = {
    'cheer': (1.03, 1.03, 1.08), 'surprise': (1.05, 1.05, 1.08), 'dance': (1.05, 1.04, 1.08), 'giggle': (1.03, 1.03, 1.0),
    'sad': (0.9, 0.965, 0.86), 'think': (0.95, 0.99, 0.94), 'yawn': (0.88, 0.96, 0.86),
}
# Words that need help in one line only: {part of the line: {word: sounds}}
FIXES = {'wind you up': {'wind': 'wˈInd'}, 'wind up Rex': {'wind': 'wˈInd'}}
