"""Build the judge's view of screenshots/: the cover fitted to 768x480 on top, the other
three in a row of 256x160 beneath, plus a 384x320 shrink of the whole sheet. It is the size
the judge effectively reads, so it is where legibility is checked, not the full 1024x640."""
import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
shots = sorted(p for p in (root / 'screenshots').iterdir() if p.suffix.lower() in ('.png', '.jpg'))
cover = Image.open(shots[0]).convert('RGB')
rest = [Image.open(p).convert('RGB') for p in shots[1:]]

sheet = Image.new('RGB', (768, 480 + 160), (10, 14, 22))
sheet.paste(cover.resize((768, 480), Image.LANCZOS), (0, 0))
for i, image in enumerate(rest[:3]):
    sheet.paste(image.resize((256, 160), Image.LANCZOS), (i * 256, 480))
sheet.save(root / 'judge-sheet.png')

shrink = sheet.resize((384, 320), Image.LANCZOS)
shrink.save(root / 'judge-sheet-384.png')
print('judge-sheet.png 768x640, judge-sheet-384.png 384x320')
