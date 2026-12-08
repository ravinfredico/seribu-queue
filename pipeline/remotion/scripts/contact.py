# Contact sheet of stills: python scripts/contact.py out.jpg cols img1 img2 ... (each tile 270x480, frame number labels)
import sys, os
from PIL import Image, ImageDraw
out, cols, imgs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W, H = 270, 480; rows = (len(imgs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W, rows * H), "#222")
d = ImageDraw.Draw(sheet)
for i, p in enumerate(imgs):
    im = Image.open(p).convert("RGB").resize((W, H)); x, y = (i % cols) * W, (i // cols) * H
    sheet.paste(im, (x, y)); d.rectangle([x, y, x + 70, y + 18], fill="#000"); d.text((x + 4, y + 3), os.path.basename(p), fill="#fff")
sheet.save(out, quality=88)
