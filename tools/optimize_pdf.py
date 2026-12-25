"""Recompress embedded images in a picture-book PDF as JPEG (text/fonts untouched).

usage: python3 optimize_pdf.py in.pdf out.pdf [quality] [max_long_side]
"""
import io
import sys

import pikepdf
from PIL import Image
from pikepdf import Name, PdfImage

src, dst = sys.argv[1], sys.argv[2]
quality = int(sys.argv[3]) if len(sys.argv) > 3 else 85
max_side = int(sys.argv[4]) if len(sys.argv) > 4 else 1600

pdf = pikepdf.open(src)
done = set()
for page in pdf.pages:
    for name, obj in page.images.items():  # deprecated but works for flat PDFs
        if obj.objgen in done:
            continue
        done.add(obj.objgen)
        if obj.get('/SMask') is not None or obj.get('/Mask') is not None:
            continue  # keep images with transparency as they are
        try:
            img = PdfImage(obj).as_pil_image()
        except Exception:
            continue
        if img.mode not in ('RGB', 'L'):
            img = img.convert('RGB')
        w, h = img.size
        scale = min(1.0, max_side / max(w, h))
        if scale < 1:
            img = img.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, 'JPEG', quality=quality, optimize=True, progressive=True, subsampling='4:2:0')
        data = buf.getvalue()
        if len(data) >= len(obj.read_raw_bytes()):
            continue  # already smaller as-is
        obj.write(data, filter=Name.DCTDecode)
        obj.Width, obj.Height = img.size
        obj.ColorSpace = Name.DeviceRGB if img.mode == 'RGB' else Name.DeviceGray
        obj.BitsPerComponent = 8
        for k in ('/DecodeParms', '/Decode'):
            if k in obj:
                del obj[k]

pdf.remove_unreferenced_resources()
pdf.save(dst, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
