# -*- coding: utf-8 -*-
"""ちえの もり ── index.html と offline.appcache を組み立てる唯一の道具。

src/template.html の <!--APP_JS--> に src/app.js、<!--UI_JS--> に src/ui.js を埋め込み、
index.html に書く。あわせて version.txt と app.js の APP_VERSION が一致するかを見て、
offline.appcache（端末にしまうファイルの一覧）を md5 入りで書き直す
（中身が変わるたびに一覧も変わる＝古い版が端末に残り続けない）。

使い方＝ python3 tools/build_app.py        終了コード 0=できた / 1=できなかった
"""
import hashlib
import io
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def read(p):
    return io.open(p, encoding='utf-8').read()


def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def main():
    app = read(os.path.join(ROOT, 'src', 'app.js'))
    ui = read(os.path.join(ROOT, 'src', 'ui.js'))
    # ずかんの つながり（v10・6本 共通の 部品）＝正本 ~/dev/zukan-hub/client/zlink.js を そのまま 写した もの（md5 の 照合は check_all）
    zl = read(os.path.join(ROOT, 'src', 'zlink.js'))
    tpl = read(os.path.join(ROOT, 'src', 'template.html'))
    m = re.search(r'^\s*CM\.APP_VERSION = (\d+);', app, re.M)
    if not m:
        sys.exit('✕ src/app.js に APP_VERSION の行がありません')
    ver = int(m.group(1))
    vp = os.path.join(ROOT, 'version.txt')
    if not os.path.exists(vp):
        sys.exit('✕ version.txt がありません')
    raw = read(vp).strip()
    if not re.match(r'^\d+$', raw) or int(raw) != ver:
        sys.exit('✕ version.txt（%s）と APP_VERSION（%d）が一致しません' % (raw, ver))
    if '</script' in app or '</script' in ui or '</script' in zl:
        sys.exit('✕ JS の中に </script が含まれています（埋め込むと壊れる）')
    if tpl.count('<!--APP_JS-->') != 1 or tpl.count('<!--UI_JS-->') != 1 or tpl.count('<!--ZLINK_JS-->') != 1:
        sys.exit('✕ template.html の埋め込み印が1つずつではありません')
    if tpl.find('<!--ZLINK_JS-->') > tpl.find('<!--APP_JS-->'):
        sys.exit('✕ zlink.js は app.js より前に置く（app.js が 読みこみ時に ZL を 使う）')
    # 共通の 見た目（KIDUI・v14）＝正本 vault 30_generated/governance/cc_harness/kid_app/ui_kit/ を そのまま 写した もの（md5 の 照合は check_all）
    kcss = read(os.path.join(ROOT, 'src', 'kidui.css'))
    kjs = read(os.path.join(ROOT, 'src', 'kidui.js')) + read(os.path.join(ROOT, 'src', 'again.js'))   # again.js＝まちがえたとき の 共通部品（12/26）
    if tpl.count('/*KIDUI_CSS*/') != 1 or tpl.count('<!--KIDUI_JS-->') != 1:
        sys.exit('✕ template.html の KIDUI の 埋め込み印が1つずつではありません')
    if '</style' in kcss or '</script' in kjs:
        sys.exit('✕ KIDUI の中に </style か </script が含まれています（埋め込むと壊れる）')
    if tpl.find('<!--KIDUI_JS-->') > tpl.find('<!--UI_JS-->'):
        sys.exit('✕ kidui.js は ui.js より前に置く')
    tpl = tpl.replace('/*KIDUI_CSS*/', kcss.rstrip('\n')).replace('<!--KIDUI_JS-->', kjs.rstrip('\n'))
    # こえ（KVOICE・v15）＝正本 vault kid_app/voice_kit/kvoice.js の 写し（md5 の 照合は check_all）と、make_voice.py が 作る 表 src/voice_map.js
    kv = read(os.path.join(ROOT, 'src', 'kvoice.js'))
    vmp = os.path.join(ROOT, 'src', 'voice_map.js')
    if not os.path.exists(vmp):
        sys.exit('✕ src/voice_map.js が ありません（python3 <vault>/30_generated/governance/cc_harness/kid_app/voice_kit/make_voice.py <アプリ> で 作る）')
    vm = read(vmp)
    if tpl.count('<!--KVOICE_JS-->') != 1 or tpl.count('<!--VOICE_MAP_JS-->') != 1:
        sys.exit('✕ template.html の こえの 埋め込み印が 1つずつでは ありません')
    if '</script' in kv or '</script' in vm:
        sys.exit('✕ こえの JS の 中に </script が 含まれています')
    if tpl.find('<!--KVOICE_JS-->') > tpl.find('<!--APP_JS-->') or tpl.find('<!--VOICE_MAP_JS-->') > tpl.find('<!--APP_JS-->'):
        sys.exit('✕ kvoice.js と voice_map.js は app.js より 前に 置く（app.js が 読みこみ時に KV.attach する）')
    vfiles = sorted(set(re.findall(r'"(a/v_[0-9a-f]{10}\.m4a)"', vm)))
    vmiss = [f for f in vfiles if not os.path.exists(os.path.join(ROOT, f))]
    if not vfiles or vmiss:
        sys.exit('✕ こえの ファイルが ありません（%d 本中 %d 本 なし・例 %s）' % (len(vfiles), len(vmiss), vmiss[:3]))
    tpl = tpl.replace('<!--KVOICE_JS-->', kv.rstrip('\n')).replace('<!--VOICE_MAP_JS-->', vm.rstrip('\n'))
    html = tpl.replace('<!--ZLINK_JS-->', zl.rstrip('\n')).replace('<!--APP_JS-->', app.rstrip('\n')).replace('<!--UI_JS-->', ui.rstrip('\n'))
    out = os.path.join(ROOT, 'index.html')
    with io.open(out, 'w', encoding='utf-8', newline='\n') as fp:
        fp.write(html)
    icon = os.path.join(ROOT, 'icon.png')
    if not os.path.exists(icon):
        sys.exit('✕ icon.png がありません（python3 tools/make_icon.py で作る）')
    imgdir = os.path.join(ROOT, 'img')
    imgs = sorted(f for f in os.listdir(imgdir) if f.endswith('.png')) if os.path.isdir(imgdir) else []
    # 絵は 66枚そろっていること（1枚でも欠けると 問題が作れない）
    if len(imgs) != 66:
        sys.exit('✕ img/ の絵が 66枚ではありません（%d枚）' % len(imgs))
    zdir = os.path.join(ROOT, 'img', 'zukan')
    zimgs = sorted('zukan/' + f for f in os.listdir(zdir) if f.endswith('.png')) if os.path.isdir(zdir) else []
    # ずかん の絵は 44枚（app.js の ZUKAN_IMGS と同じ数）
    n_z = len(re.findall(r"\['[a-z_]+', '[^']+'\]", app.split('var ZUKAN_IMGS')[1].split('];')[0])) if 'var ZUKAN_IMGS' in app else 0
    if len(zimgs) != n_z:
        sys.exit('✕ img/zukan/ の絵（%d枚）と app.js の ZUKAN_IMGS（%d）が合いません' % (len(zimgs), n_z))
    # ずかんの「そのほか」（v10）＝zlink.js の Z.OTHER のうち、app.js の 自前の canvas の 絵（PICS の 前の 8つ）に ないものだけ 絵を 写す（img/zo/<id>.png）。
    # app.js の OTHER_IMGS・img/zo/ の 絵・Z.OTHER の 3つが 合わなければ 止める
    # v13（zlink.js 版4）＝Z.OTHER は 前の 10（Z.OTHER_OLD）＋足した 54（Z.ADD）。足した 54 は 全部 絵（img/zo/）で、app.js は ZL.ADD から 引く（書き写さない）
    zo = re.search(r"Z\.OTHER_OLD = \[([^\]]*)\]", zl)
    zoids = re.findall(r"'([a-z_]+)'", zo.group(1)) if zo else []
    za = re.search(r"Z\.ADD = \[([^\]]*)\]", zl)
    addids = re.findall(r"'([a-z_]+)'", za.group(1)) if za else []
    if len(addids) != 54 or len(set(addids)) != 54 or 'Z.OTHER = Z.OTHER_OLD.concat(Z.ADD);' not in zl:
        sys.exit('✕ zlink.js の Z.ADD（%d）が 54 では ありません（版4 の 形では ない）' % len(addids))
    if 'global.ZL.ADD' not in app.split('var OTHER_IMGS = [')[1].split('var ZIMG')[0]:
        sys.exit('✕ app.js が 足した 54ひき（ZL.ADD）を そのほかの 絵に 入れていません')
    canvas_ids = re.findall(r"\{ id: '([a-z_]+)', name: '[^']+', draw: function", app.split('var PICS = [')[1].split('var ZUKAN_IMGS')[0]) if 'var PICS = [' in app else []
    oi = re.search(r"var OTHER_IMGS = \[([^\]]*)\]", app)
    oids = re.findall(r"'([a-z_]+)'", oi.group(1)) if oi else []
    zodir = os.path.join(imgdir, 'zo')
    zoimgs = sorted('zo/' + f for f in os.listdir(zodir) if f.endswith('.png')) if os.path.isdir(zodir) else []
    if len(zoids) != 10 or len(canvas_ids) != 8:
        sys.exit('✕ zlink.js の Z.OTHER（%d）か app.js の 自前の 絵（%d）が 読めません' % (len(zoids), len(canvas_ids)))
    bad = [c for c in canvas_ids if c not in zoids]
    if bad:
        sys.exit('✕ 自前の 絵の 記号が Z.OTHER に ありません（記号を 作らず 止める）: %s' % bad)
    need = sorted(z for z in zoids if z not in canvas_ids)
    if sorted(oids) != need or zoimgs != sorted('zo/' + z + '.png' for z in need + addids):
        sys.exit('✕ そのほかの 絵が 合いません＝要る %s＋足した %d・OTHER_IMGS %s・img/zo/ %d枚' % (need, len(addids), oids, len(zoimgs)))
    # ずかんの 108ひき 全部に、アプリが 読む 場所の 絵が ある（自前の canvas 8・img/zukan 44・img/zo 56）
    if len(canvas_ids) + len(zimgs) + len(zoimgs) != 108:
        sys.exit('✕ ずかんの 絵が 108 では ありません（%d）' % (len(canvas_ids) + len(zimgs) + len(zoimgs)))
    imgs = imgs + zimgs + zoimgs
    manifest = (
        'CACHE MANIFEST\n'
        '# ちえの もり はんすう %d\n'
        '# index.html md5 %s\n'
        '# icon.png md5 %s\n'
        '# img %d files md5 %s\n'
        '# voice %d files md5 %s\n'
        '\nCACHE:\n./\nindex.html\nicon.png\n%s\n%s\n\nNETWORK:\n*\n'
    ) % (ver, md5(out), md5(icon), len(imgs), hashlib.md5(''.join(md5(os.path.join(imgdir, f)) for f in imgs).encode('utf-8')).hexdigest(),
         len(vfiles), hashlib.md5(''.join(md5(os.path.join(ROOT, f)) for f in vfiles).encode('utf-8')).hexdigest(),
         '\n'.join('img/' + f for f in imgs), '\n'.join(vfiles))
    with io.open(os.path.join(ROOT, 'offline.appcache'), 'w', encoding='utf-8', newline='\n') as fp:
        fp.write(manifest)
    print('できました ＝ index.html（%d バイト・はんすう %d・md5 %s）・offline.appcache' % (os.path.getsize(out), ver, md5(out)))


if __name__ == '__main__':
    main()
