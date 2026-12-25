#!/usr/bin/env python3
"""Озвучка нейросетевым голосом (Piper через sherpa-onnx). Нужны: pip install 'sherpa-onnx<2' numpy lameenc
Модели: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models (vits-piper-ИМЯ.tar.bz2, распаковать в TTS_DIR)."""
import os, re, numpy as np, sherpa_onnx, lameenc

DIR = os.environ.get('TTS_DIR', '.')
SLOW, LIFE = 1 / 0.6, 1.0  # length_scale: обычная скорость (−40%) и «как в жизни»
# голоса говорят с разной скоростью; поправка приводит их к одному темпу (около 5 слогов в секунду «как в жизни», 3 — обычная)
PACE = {'nl_NL-pim-medium': 1.0, 'nl_NL-ronnie-medium': 1.2, 'nl_NL-alex-medium': 1.6, 'nl_BE-nathalie-medium': 1.27}

# слова, которые синтезатор читает неверно: пишем так, как они звучат
SAY = {'UWV': 'uu wee vee', 'horloge': 'hor loozje', 'jenever': 'je never', 'Française': 'Fran sèze', 'fysiotherapeut': 'fiziotérapuit', 'fysiotherapeuten': 'fiziotérapuiten',
       'casemanager': 'keesmennedzjer', 'casemanagers': 'keesmennedzjers', 'privacy': 'praive sie', 'probleemanalyse': 'probleemanalieze', 'probleemanalyses': 'probleemanaliezes',
       're-integratie': 'reeïntegratie', 'jazz': 'dzjes', 'ketchup': 'ketsjup', 'Kyiv': 'Kieief', 'retour': 'retoer', 'bonjour': 'bonzjoer', 'Texel': 'Tessel', 'Mmm': 'Hm'}
LOW = {k.lower(): v for k, v in SAY.items()}
WORD = re.compile(r"[\w'-]+")

def spoken(t):
    t = WORD.sub(lambda m: LOW.get(m[0].lower(), m[0]), t)
    return t if t[-1] in '.!?' else t.rstrip(',;:…') + '.'

def load(name, threads=1):
    d = f'{DIR}/vits-piper-{name}'
    m = sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/{name}.onnx', tokens=f'{d}/tokens.txt', data_dir=f'{d}/espeak-ng-data', noise_scale=0.5, noise_scale_w=0.6)
    e = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=m, num_threads=threads)))
    return e, PACE.get(name, 1)

def clean(x, sr):
    """Обрезать тишину, выровнять громкость, плавно начать и закончить, добавить паузу в начале."""
    x = np.asarray(x, dtype=np.float32); n = int(sr * .01); k = len(x) // n
    if not k: return x
    e = np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)); on = np.where(e > max(e.max() * .02, .001))[0]
    a, b = max(0, on[0] * n - int(sr * .04)), min(len(x), (on[-1] + 1) * n + int(sr * .08)); x = x[a:b].copy(); e = e[on]
    x *= .11 / np.sqrt((e[e > e.max() * .15] ** 2).mean())
    p = np.abs(x).max()
    if p > .89: x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .29 * np.tanh((np.abs(x) - .6) / .29)), x)
    f = int(sr * .015); x[:f] *= np.linspace(0, 1, f); x[-f * 2:] *= np.linspace(1, 0, f * 2)
    return np.concatenate([np.zeros(int(sr * .12)), x, np.zeros(int(sr * .12))])

def mp3(x, sr, kbps=40):
    c = lameenc.Encoder(); c.set_bit_rate(kbps); c.set_in_sample_rate(sr); c.set_channels(1); c.set_quality(2); c.silence()
    return bytes(c.encode((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()) + c.flush())

def say(engine, text, scale=SLOW, kbps=32):
    """scale — длительность звуков: темп меняется при синтезе, а не растягиванием готового звука"""
    e, pace = engine; a = e.generate(spoken(text), sid=0, speed=1 / (scale * pace)); return mp3(clean(a.samples, a.sample_rate), a.sample_rate, kbps)
