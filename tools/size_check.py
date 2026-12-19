# -*- coding: utf-8 -*-
"""きいて まる ── 端末に しまう 量（offline.appcache の一覧の合計）が 上限（20MB）以下か。1枚 200KB 以下か（設計書 §8 の 4 段）。"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 2026-12-17 しげ決定（案A）：ずかん108ひきで 20.6MB になったため 21MB に上げ、実機の「つうしん なしの じゅんび」で しまえたかを確かめる（iOS10 の本当の上限は記録なし）
LIMIT = 21 * 1048576
IMG_LIMIT = 200 * 1024


def main():
    rc = one('offline.appcache')
    if os.path.exists(os.path.join(ROOT, 'tk.appcache')):   # ほし の もんだい（別の 一覧＝別に しまう）
        rc = max(rc, one('tk.appcache'))
    return rc


def one(name):
    print('【%s】' % name)
    man = io.open(os.path.join(ROOT, name), encoding='utf-8').read().split('\n')
    files = []
    sec = ''
    for l in man:
        l = l.strip()
        if l.endswith(':'):
            sec = l
            continue
        if sec == 'CACHE:' and l and not l.startswith('#') and l != './':
            files.append(l)
    total = 0
    big = []
    for f in files:
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            print('✕ 一覧にあるのに無い: ' + f)
            return 1
        b = os.path.getsize(p)
        total += b
        if f.startswith('img/') and b > IMG_LIMIT:
            big.append('%s %dKB' % (f, b // 1024))
    print('しまう量 %.1f MB（%d ファイル・上限 %.0f MB）・絵の最大 %dKB' % (total / 1048576.0, len(files), LIMIT / 1048576.0, max(os.path.getsize(os.path.join(ROOT, f)) for f in files if f.startswith('img/')) // 1024))
    for b in big:
        print('✕ 200KB をこえる絵: ' + b)
    ok = total <= LIMIT and not big
    print('SIZE=%s' % ('PASS' if ok else 'FAIL'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
