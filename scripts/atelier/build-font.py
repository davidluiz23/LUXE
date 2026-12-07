"""Derive a display-only cut from the owner's supplied Alkebulan font.

The original remains intact. Outline proportions, capital crossbar height,
sidebearings and kerning are edited; body text stays in Manrope.
"""
from pathlib import Path
from math import sin, pi
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path('C:/Users/OWNER/OneDrive/Desktop/AlkebulanDisplay-Regular.ttf')
OUT = ROOT / 'Frontend/assets/fonts'
font = TTFont(SOURCE)
cmap = font.getBestCmap()
capitals = {cmap[ord(c)] for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if ord(c) in cmap}
lower = {cmap[ord(c)] for c in 'abcdefghijklmnopqrstuvwxyz' if ord(c) in cmap}
sculpted = {cmap[ord(c)] for c in 'AEFHBR' if ord(c) in cmap}
glyf = font['glyf']
for name in font.getGlyphOrder():
    glyph = glyf[name]
    scale = 1.16 if name in capitals else 1.065
    advance, lsb = font['hmtx'][name]
    # Extra width lives in the drawn form, not padded CSS tracking.
    if glyph.isComposite():
        for component in glyph.components:
            if hasattr(component, 'x'):
                component.x = round(component.x * scale)
    elif glyph.numberOfContours > 0:
        coords, _, _ = glyph.getCoordinates(glyf)
        for i, (x, y) in enumerate(coords):
            if name in sculpted and 160 < y < 540:
                y -= 19 * sin(pi * (y - 160) / 380)
            coords[i] = (round(x * scale), round(y))
        glyph.coordinates = coords
    glyph.removeHinting()
    font['hmtx'][name] = (round(advance * scale) - (9 if name in capitals else 0), round(lsb * scale))
    glyph.recalcBounds(glyf)

# A bespoke display alphabet within the licensed source family. These seven
# capitals are newly drawn outlines, not CSS stretching or a renamed font.
# The low A counter, split K junction and chamfered terminals echo the angular
# brand mark without turning the lettering into pictograms. Other glyphs retain
# the optically widened source forms, including accented lowercase letters.
def polygon(pen, points):
    pen.moveTo(points[0])
    for point in points[1:]: pen.lineTo(point)
    pen.closePath()

def capital(letter, width, draw):
    pen = TTGlyphPen(None)
    draw(pen)
    name = cmap[ord(letter)]
    glyf[name] = pen.glyph()
    glyf[name].recalcBounds(glyf)
    font['hmtx'][name] = (width, glyf[name].xMin)

def draw_a(p):
    polygon(p, [(8,0),(226,720),(301,720),(564,0),(437,0),(367,206),(137,206),(76,0)])
    polygon(p, [(151,247),(352,247),(245,563)])

def stem(p, x=34):
    polygon(p, [(x,0),(x+161,0),(x+161,21),(x+125,36),(x+125,684),(x+161,699),(x+161,720),(x,720),(x,699),(x+38,684),(x+38,36),(x,21)])

def draw_k(p):
    stem(p)
    polygon(p, [(144,326),(420,720),(485,720),(242,365),(552,0),(407,0),(151,305)])

def draw_e(p):
    polygon(p, [(34,0),(474,0),(494,88),(470,88),(435,31),(159,31),(159,337),(370,337),(386,315),(407,315),(407,391),(386,391),(370,368),(159,368),(159,689),(422,689),(455,637),(477,637),(461,720),(34,720),(34,699),(72,684),(72,36),(34,21)])

def draw_l(p):
    polygon(p, [(34,0),(463,0),(491,100),(467,100),(420,31),(159,31),(159,684),(201,699),(201,720),(34,720),(34,699),(72,684),(72,36),(34,21)])

def draw_n(p):
    polygon(p, [(28,0),(153,0),(153,21),(113,36),(113,612),(471,0),(519,0),(519,684),(557,699),(557,720),(432,720),(432,699),(472,684),(472,178),(156,720),(28,720),(28,699),(70,675),(70,36),(28,21)])

def draw_u(p):
    p.moveTo((30,720));p.lineTo((211,720));p.lineTo((211,698));p.lineTo((164,682));p.lineTo((164,190))
    p.qCurveTo((164,29),(320,29));p.qCurveTo((467,29),(467,190));p.lineTo((467,682));p.lineTo((423,698));p.lineTo((423,720));p.lineTo((554,720));p.lineTo((554,698));p.lineTo((512,682));p.lineTo((512,193))
    p.qCurveTo((512,-10),(298,-10));p.qCurveTo((70,-10),(70,190));p.lineTo((70,682));p.lineTo((30,698));p.closePath()

def draw_b(p):
    p.moveTo((34,0));p.lineTo((279,0));p.qCurveTo((522,0),(522,193));p.qCurveTo((522,338),(355,367));p.qCurveTo((486,397),(486,544));p.qCurveTo((486,720),(275,720));p.lineTo((34,720));p.lineTo((34,699));p.lineTo((72,684));p.lineTo((72,36));p.lineTo((34,21));p.closePath()
    p.moveTo((159,389));p.lineTo((159,689));p.lineTo((258,689));p.qCurveTo((379,689),(379,539));p.qCurveTo((379,389),(251,389));p.closePath()
    p.moveTo((159,31));p.lineTo((159,357));p.lineTo((262,357));p.qCurveTo((410,357),(410,194));p.qCurveTo((410,31),(274,31));p.closePath()

for letter, width, draw in [('A',574,draw_a),('K',566,draw_k),('E',520,draw_e),('L',512,draw_l),('N',580,draw_n),('U',580,draw_u),('B',550,draw_b)]:
    capital(letter, width, draw)

# Keep the source's proven mark positioning and tune pair spacing to new width.
if 'GPOS' in font:
    def scale_values(value):
        if value is not None and hasattr(value, 'XAdvance'):
            value.XAdvance = round(value.XAdvance * 1.09)
    for lookup in font['GPOS'].table.LookupList.Lookup:
        for table in lookup.SubTable:
            if lookup.LookupType == 9:
                table = table.ExtSubTable
            if hasattr(table, 'PairSet'):
                for pair_set in table.PairSet:
                    for record in pair_set.PairValueRecord:
                        scale_values(record.Value1)
                        scale_values(record.Value2)
            if hasattr(table, 'Class1Record'):
                for first in table.Class1Record:
                    for second in first.Class2Record:
                        scale_values(second.Value1)
                        scale_values(second.Value2)

names = {1:'Alkebulan Atelier',2:'Display',3:'Alkebulan Atelier Display 1.100',
         4:'Alkebulan Atelier Display',6:'AlkebulanAtelier-Display',
         16:'Alkebulan Atelier',17:'Display',
         13:'Derived from the owner-supplied Alkebulan Display, based on Instrument Serif. Licensed under the SIL Open Font License, Version 1.1.'}
for name_id, value in names.items():
    font['name'].setName(value,name_id,3,1,0x409)
    font['name'].setName(value,name_id,1,0,0)
font['head'].fontRevision = 1.1
for tag in ['fpgm','prep','cvt ']:
    if tag in font: del font[tag]
OUT.mkdir(parents=True, exist_ok=True)
font.save(OUT / 'alkebulan-atelier-display.ttf')
font.flavor = 'woff2'
font.save(OUT / 'alkebulan-atelier-display.woff2')
check=TTFont(OUT / 'alkebulan-atelier-display.woff2')
assert all(ord(c) in check.getBestCmap() for c in 'ALKEBULANIjeleDurbarDùn')
print(f'Built Alkebulan Atelier Display: {len(check.getGlyphOrder())} glyphs, TTF and WOFF2. Original untouched.')
