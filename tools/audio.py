#!/usr/bin/env python3
"""Аудио для всего курса. Добавляет только недостающие файлы, лишние показывает (--clean удаляет).
  TTS_DIR=папка_с_моделями python3 tools/audio.py ГОЛОС ВТОРОЙ_ГОЛОС [--limit N] [--clean] [--check]
Например: python3 tools/audio.py nl_NL-pim-medium nl_BE-nathalie-medium
Пишет audio/<голос>/n (обычная скорость, −40%), audio/<голос>/l (как в жизни) и content/audio.json со списком готовых файлов."""
import sys, os, json, subprocess, time
from multiprocessing import Pool
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, 'tools'))
arg = [a for a in sys.argv[1:] if not a.startswith('--')]
MAIN, SECOND = arg[:2]
V = MAIN.split('-')[1]; OUT = os.path.join(R, 'audio', V)
path = lambda h, k: os.path.join(OUT, k, h[0], h + '.mp3')
E = {}

def work(x):
    import tts
    h, text, b = x; name = SECOND if b else MAIN
    if name not in E: E[name] = tts.load(name)
    n = 0
    for k, scale in (('n', tts.SLOW), ('l', tts.LIFE)):
        p = path(h, k)
        if os.path.exists(p): continue
        d = tts.say(E[name], text, scale)
        if len(d) < 1200: return (h, text, 'слишком короткий файл')
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p + '.tmp', 'wb') as f: f.write(d)
        os.replace(p + '.tmp', p); n += 1
    return n

def main():
    L = json.loads(subprocess.run(['node', os.path.join(R, 'tools', 'texts.js')], capture_output=True, check=True, text=True).stdout)
    need = [x for x in L if not (os.path.exists(path(x[0], 'n')) and os.path.exists(path(x[0], 'l')))]
    print(f'текстов {len(L)}, без звука {len(need)}', flush=True)
    if '--check' in sys.argv:
        for x in need[:50]: print('НЕТ', x)
        sys.exit(bool(need))
    if '--limit' in sys.argv: need = need[:int(sys.argv[sys.argv.index('--limit') + 1])]
    t = time.time(); bad = []
    with Pool(os.cpu_count()) as p:
        for i, r in enumerate(p.imap_unordered(work, need, chunksize=16), 1):
            if isinstance(r, tuple): bad.append(r)
            if i % 500 == 0: print(f'{i}/{len(need)}, {time.time() - t:.0f} с', flush=True)
    ok = [x[0] for x in L if os.path.exists(path(x[0], 'n')) and os.path.exists(path(x[0], 'l'))]
    json.dump({'v': V, 'name': V.capitalize(), 'h': ''.join(h for h in ok if len(h) == 8), 'b': ''.join(h[:8] for h in ok if len(h) == 9)}, open(os.path.join(R, 'content', 'audio.json'), 'w'), separators=(',', ':'))
    keep = {x[0] for x in L}; old = [os.path.join(d, f) for d, _, fs in os.walk(OUT) for f in fs if f[:-4] not in keep]
    if '--clean' in sys.argv:
        for f in old: os.unlink(f)
    print(f'готово {len(ok)} из {len(L)} за {time.time() - t:.0f} с; ошибок {len(bad)}; лишних файлов {len(old)}'); [print(b) for b in bad[:20]]

if __name__ == '__main__': main()
