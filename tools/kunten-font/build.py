#!/usr/bin/env python3
"""OpenCHJ Kunten: Unicode の漢文用記号（U+3190〜U+319F）だけを収めた Web フォントを作る。

本文の仮名・漢数字と見分けやすいように、記号を小さく右下に寄せ、色（COLR/CPAL）を付ける。
字形は Noto Sans JP（SIL Open Font License 1.1）から取る。

使い方:
    pip install fonttools brotli
    npm pack @fontsource/noto-sans-jp && tar xzf fontsource-noto-sans-jp-*.tgz
    python3 build.py package/files ../../assets/fonts/openchj-kunten.woff2
"""
import glob
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

# 漢文用記号 -> 字形を借りる文字
SOURCE = {
    0x3191: 'レ', 0x3192: '一', 0x3193: '二', 0x3194: '三', 0x3195: '四',
    0x3196: '上', 0x3197: '中', 0x3198: '下',
    0x3199: '甲', 0x319A: '乙', 0x319B: '丙', 0x319C: '丁',
    0x319D: '天', 0x319E: '地', 0x319F: '人',
}
TATE = 0x3190            # 竪点: 短い横線を描く
WEIGHT = '700'           # 縮小しても線が細くならないように太字から取る
SCALE = 0.70             # 字形の縮小率
DX, DY = 30, -100        # 右下に寄せる（単位は 1000 分の 1 em）
ADVANCE = 760            # 送り幅
COLOR = (0xC0, 0x39, 0x2B, 0xFF)  # 返り点の色


def find_glyphs(files_dir):
    """文字 -> (フォント, グリフ名)。fontsource の分割ファイルから探す"""
    found = {}
    wanted = set(SOURCE.values())
    for path in sorted(glob.glob(files_dir + '/noto-sans-jp-*-' + WEIGHT + '-normal.woff2')):
        font = TTFont(path)
        cmap = font.getBestCmap()
        for ch in wanted - set(found):
            if ord(ch) in cmap:
                found[ch] = (font, cmap[ord(ch)])
        if len(found) == len(wanted):
            break
    missing = wanted - set(found)
    if missing:
        sys.exit('字形が見つかりません: ' + ''.join(sorted(missing)))
    return found


def small_glyph(font, name):
    glyph_set = font.getGlyphSet()
    scale = SCALE * 1000 / font['head'].unitsPerEm
    rec = DecomposingRecordingPen(glyph_set)
    glyph_set[name].draw(rec)
    pen = TTGlyphPen(None)
    rec.replay(TransformPen(pen, (scale, 0, 0, scale, DX, DY)))
    return pen.glyph()


def bar_glyph():
    pen = TTGlyphPen(None)
    x0, x1, y0, y1 = 120, 640, 250, 335
    pen.moveTo((x0, y0))
    pen.lineTo((x0, y1))
    pen.lineTo((x1, y1))
    pen.lineTo((x1, y0))
    pen.closePath()
    return pen.glyph()


def main(files_dir, out):
    found = find_glyphs(files_dir)
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    cmap, layers = {}, {}
    for code in [TATE] + sorted(SOURCE):
        name = 'uni%04X' % code
        if code == TATE:
            make = bar_glyph
        else:
            font, src = found[SOURCE[code]]
            make = lambda font=font, src=src: small_glyph(font, src)
        glyphs[name] = make()            # 色に対応しない環境では、これが黒で描かれる
        glyphs[name + '.color'] = make()
        cmap[code] = name
        layers[name] = [(name + '.color', 0)]

    order = list(glyphs)
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n: (ADVANCE, 0) for n in order})
    fb.setupHorizontalHeader(ascent=880, descent=-120)
    fb.setupNameTable({
        'familyName': 'OpenCHJ Kunten',
        'styleName': 'Regular',
        'copyright': 'Glyphs derived from Noto Sans JP, (c) 2014-2021 Adobe (http://www.adobe.com/), '
                     "with Reserved Font Name 'Source'. Modified for the OpenCHJ project.",
        'licenseDescription': 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
        'licenseInfoURL': 'https://openfontlicense.org',
    })
    fb.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=880, usWinDescent=120)
    fb.setupPost()
    fb.setupCOLR(layers)
    fb.setupCPAL([[tuple(c / 255 for c in COLOR)]])
    fb.font.flavor = 'woff2'
    fb.save(out)
    print(out, len(order), 'glyphs')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
