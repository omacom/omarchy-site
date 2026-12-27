#!/usr/bin/env python3
"""Write src/fonts/geist-language-names.woff2: Geist cut down to the letters
the languages' own names use beyond Latin, in the menu's one weight, so opening
the menu doesn't download three whole files for a few words.

    .venv-fonts/bin/python scripts/prepare-language-names-font.py

Run it again after adding a language (see scripts/fonts/social/README.md for
the venv). Letters it lacks come from the full files, as before.
"""
import json
from io import BytesIO
from pathlib import Path

from fontTools.merge import Merger
from fontTools.subset import Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / 'node_modules/@fontsource-variable/geist/files'

locales = json.loads((ROOT / 'src/i18n/locales.json').read_text())
left = {ord(c) for l in locales.values() for c in l['name'] if ord(c) > 0xFF}
parts = []
for name in ('latin-ext', 'cyrillic', 'vietnamese'):
    font = TTFont(FILES / f'geist-{name}-wght-normal.woff2')
    letters = left & set(font.getBestCmap())
    left -= letters
    if not letters:
        continue
    font = instantiateVariableFont(font, {'wght': 400})
    subsetter = Subsetter()
    subsetter.populate(unicodes=letters)
    subsetter.subset(font)
    font.flavor = None
    part = BytesIO()
    font.save(part)
    part.seek(0)
    parts.append(part)
font = Merger().merge(parts)
font.flavor = 'woff2'
# The same letters give the same file.
font.recalcTimestamp = False
font['head'].created = font['head'].modified = 0
font.save(ROOT / 'src/fonts/geist-language-names.woff2')
