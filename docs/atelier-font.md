# ALKEBULAN Atelier Display

The owner's `Desktop/AlkebulanDisplay-Regular.ttf` identifies itself internally as a derivative of Instrument Serif (2022 Instrument Serif Project Authors), with the SIL Open Font License link. The new derivative retains that copyright and license and uses a distinct family/PostScript name.

Reproduce with `python scripts/atelier/build-font.py`. Original Desktop files are never overwritten. Outputs are `Frontend/assets/fonts/alkebulan-atelier-display.ttf` and `.woff2` (220 glyphs).

Version 1.100 adds newly drawn A, L, K, E, B, U and N outlines: a lower triangular A counter, split K junction, open bowls and chamfered terminals. The remaining source capitals are 16% wider; other forms are 6.5% wider; selected capital mid-height strokes are lowered by up to 19 font units. Sidebearings and pair positioning are adjusted, and obsolete outline hints are removed. Accented letters, including Dùn Dùn, remain available. This is a custom derivative with seven bespoke capitals, not a wholly new 220-glyph typeface.

The owner's November 5 correction rejects oversized brand lettering: the header now uses this face at a modest size, the giant footer wordmark is removed, and homepage headings cap at 48px desktop / 36px phone. Manrope remains the reading/control face. The source Instrument Serif italic remains available for editorial accents.

Black Balance's supplied URL was unreachable during this task. This font is an independent development of the supplied ALKEBULAN font, not a claimed replica of an unseen reference. Review specimen: `D:/ALKEBULAN-final/font-specimen.html` and `.png`. Existing `Frontend/assets/fonts/instrumentserif-OFL.txt` supplies the license text.
