#!/usr/bin/env python3
"""병원 놀이 그림 만들기: python3 tools/hospital_art.py 폴더
폴더에는 pickle-closet 의 inbox/hospital-*.png 다섯 장(있으면 hospital-stickers.png 도). 결과는 hospital/art/.
스티커 시트가 아직 없으면 증상 아이콘·스티커·소품을 임시로 그려 넣음(같은 이름이라 나중에 시트만 넣고 다시 돌리면 됨)."""
import sys, os, math
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hospital', 'art')
os.makedirs(OUT, exist_ok=True)
ANIMAL = 'dog cat rabbit hamster chick bear panda fox turtle'.split()
KID = 'boy1 boy2 boy3 girl1 girl2 girl3 baby granny grandpa'.split()
ITEMS = 'stetho thermo bandaid bandage medicine ice magnifier blanket snack'.split()
STICK = 'sy_fever sy_wound sy_tummy st_star st_heart st_crown de_pot de_teddy de_balloon'.split()


def load(name):
    return np.array(Image.open(os.path.join(SRC, name)).convert('RGB'))


def erase(img, box):
    """제미나이 반짝이 표시 지우기: 네모 안의 주변보다 밝은 점만 메움"""
    x0, y0, x1, y1 = box
    part = img[y0:y1, x0:x1]
    gray = cv2.cvtColor(part, cv2.COLOR_RGB2GRAY).astype(float)
    m = ((gray - cv2.medianBlur(gray.astype(np.uint8), 41)) > 9).astype(np.uint8)
    m = cv2.dilate(m, np.ones((7, 7), np.uint8))
    img[y0:y1, x0:x1] = cv2.inpaint(part, m, 7, cv2.INPAINT_TELEA)


def sheet(file, names, holes=(), out_size=420):
    im = load(file)
    H, W = im.shape[:2]
    bg = np.median(np.concatenate([im[:8].reshape(-1, 3), im[:, :8].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((im.astype(float) - bg) ** 2).sum(axis=2))
    # 바깥에서 이어진 바탕만 지움(흰 털에 구멍이 나지 않게)
    lab, _ = ndimage.label(dist < 13)
    edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    back = np.isin(lab, [v for v in edge if v])
    # 청진기 고리처럼 안에 갇힌 바탕
    for cell in holes:
        cx, cy = cell % 3, cell // 3
        sub = np.zeros_like(back)
        sub[cy * H // 3:(cy + 1) * H // 3, cx * W // 3:(cx + 1) * W // 3] = True
        l2, n = ndimage.label((dist < 9) & sub & ~back)
        for i, area in enumerate(ndimage.sum_labels(np.ones_like(dist), l2, range(1, n + 1)), 1):
            if area > 600:
                back |= l2 == i
    fg = ndimage.binary_opening(~back, iterations=1)
    alpha = np.clip((ndimage.gaussian_filter(fg.astype(float), 0.8) - 0.2) / 0.6, 0, 1)
    lab, n = ndimage.label(fg)
    cells = [np.zeros((H, W), bool) for _ in range(9)]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == i
        if m.sum() < 60:
            continue
        cy, cx = ndimage.center_of_mass(m)
        c = int((sl[0].start + cy) * 3 // H) * 3 + int((sl[1].start + cx) * 3 // W)
        cells[c][sl] |= m
    for k, name in enumerate(names):
        soft = ndimage.binary_dilation(cells[k], iterations=2)
        a = (alpha * soft * 255).astype(np.uint8)
        pic = Image.fromarray(np.dstack([im, a]), 'RGBA')
        pic = pic.crop(pic.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
        pic.thumbnail((out_size, out_size), Image.LANCZOS)
        pic.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)


def room(file, name, spark=None):
    im = load(file)
    if spark:
        erase(im, spark)
    Image.fromarray(im).save(os.path.join(OUT, name + '.webp'), quality=84, method=6)


# ---- 시트가 없을 때의 임시 그림 ----
S = 4
LINE = (150, 105, 85, 255)


def canvas():
    im = Image.new('RGBA', (240 * S, 240 * S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def P(*pts):
    return [(x * S, y * S) for x, y in pts]


def oval(d, x0, y0, x1, y1, fill, line=LINE, w=5):
    d.ellipse([x0 * S, y0 * S, x1 * S, y1 * S], fill=fill, outline=line, width=w * S if line else 0)


def poly(d, pts, fill):
    d.polygon(P(*pts), fill=fill)
    d.line(P(*pts, pts[0], pts[1]), fill=LINE, width=5 * S, joint='curve')


def heart(cx, cy, r):
    pts = []
    for i in range(120):
        t = i / 120 * 2 * math.pi
        pts.append((cx + r * 16 * math.sin(t) ** 3 / 16,
                    cy - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16))
    return pts


def placeholder(name):
    im, d = canvas()
    if name == 'sy_fever':
        oval(d, 30, 30, 210, 210, (255, 222, 196, 255))
        for x in (82, 158):
            oval(d, x - 10, 92, x + 10, 112, LINE, None)
        for x in (68, 172):
            oval(d, x - 24, 120, x + 24, 154, (244, 110, 110, 220), None)
        d.arc([95 * S, 150 * S, 145 * S, 185 * S], 200, 340, fill=LINE, width=6 * S)
    elif name == 'sy_wound':
        for ang, col in ((45, (255, 176, 186, 255)), (-45, (250, 214, 170, 255))):
            part, pd = canvas()
            pd.rounded_rectangle([25 * S, 92 * S, 215 * S, 148 * S], 28 * S, fill=col, outline=LINE, width=5 * S)
            pd.rounded_rectangle([92 * S, 97 * S, 148 * S, 143 * S], 8 * S, fill=(255, 240, 225, 255))
            im.alpha_composite(part.rotate(ang, Image.BICUBIC))
    elif name == 'sy_tummy':
        oval(d, 38, 38, 202, 202, (255, 232, 170, 255))
        pts = []
        for i in range(220):
            t = i / 219 * 4.6 * math.pi
            r = 6 + t * 4
            pts.append((120 + r * math.cos(t), 120 + r * math.sin(t)))
        d.line(P(*pts), fill=(214, 128, 70, 255), width=9 * S, joint='curve')
    elif name == 'st_star':
        pts = [(120 + (100 if i % 2 == 0 else 48) * math.sin(i * math.pi / 5),
                124 - (100 if i % 2 == 0 else 48) * math.cos(i * math.pi / 5)) for i in range(10)]
        poly(d, pts, (255, 214, 92, 255))
    elif name == 'st_heart':
        poly(d, heart(120, 112, 92), (255, 138, 162, 255))
        oval(d, 72, 70, 100, 98, (255, 214, 224, 255), None)
    elif name == 'st_crown':
        poly(d, [(35, 185), (28, 70), (80, 122), (120, 42), (160, 122), (212, 70), (205, 185)], (255, 205, 80, 255))
        for x, c in ((70, (255, 130, 150, 255)), (120, (120, 200, 230, 255)), (170, (150, 214, 150, 255))):
            oval(d, x - 12, 150, x + 12, 174, c, w=3)
    elif name == 'de_pot':
        for x0, y0, x1, y1 in ((62, 40, 128, 128), (112, 28, 178, 118), (90, 20, 142, 130)):
            oval(d, x0, y0, x1, y1, (150, 200, 140, 255))
        poly(d, [(60, 130), (180, 130), (164, 222), (76, 222)], (222, 150, 110, 255))
    elif name == 'de_teddy':
        brown, light = (200, 152, 108, 255), (240, 214, 180, 255)
        for x in (74, 166):
            oval(d, x - 28, 18, x + 28, 74, brown)
        oval(d, 55, 128, 185, 228, brown)
        oval(d, 58, 34, 182, 146, brown)
        oval(d, 92, 88, 148, 134, light, w=3)
        for x in (94, 146):
            oval(d, x - 7, 72, x + 7, 88, LINE, None)
        oval(d, 111, 94, 129, 108, LINE, None)
        oval(d, 92, 158, 148, 212, light, w=3)
    elif name == 'de_balloon':
        d.line(P((62, 98), (120, 225), (178, 98)), fill=LINE, width=3 * S)
        d.line(P((120, 100), (120, 225)), fill=LINE, width=3 * S)
        for x, y, c in ((62, 70, (255, 150, 160, 255)), (178, 70, (140, 196, 240, 255)), (120, 56, (255, 216, 110, 255))):
            oval(d, x - 42, y - 50, x + 42, y + 50, c)
            oval(d, x - 24, y - 34, x - 6, y - 12, (255, 255, 255, 150), None)
    return im.resize((240, 240), Image.LANCZOS)


sheet('hospital-patients.png', ANIMAL)
sheet('hospital-patients-kid.png', KID)
sheet('hospital-items.png', ITEMS, holes=(0,), out_size=300)
room('hospital-bg.png', 'bg_animal')
room('hospital-bg-kid.png', 'bg_kid', (1105, 680, 1205, 780))
if os.path.exists(os.path.join(SRC, 'hospital-stickers.png')):
    sheet('hospital-stickers.png', STICK, out_size=240)
else:
    for n in STICK:
        placeholder(n).save(os.path.join(OUT, n + '.webp'), quality=92)
    print('스티커 시트가 없어 임시 그림을 그림')
print(len(os.listdir(OUT)), '장')
