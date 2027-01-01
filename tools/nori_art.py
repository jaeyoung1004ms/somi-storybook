#!/usr/bin/env python3
"""놀이 카드 도트 그림 자르기. python3 tools/nori_art.py 원본폴더
연한 크림색 바탕을 가장자리에서부터 지우고, 격자 칸별로 잘라 games/icons, games/art 에 저장."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'games')

def cut(name, cols, rows):
    rgb = np.array(Image.open(os.path.join(src, name)).convert('RGB')).astype(int)
    H, W, _ = rgb.shape
    bg = np.median(np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3)]), axis=0)
    near = np.abs(rgb - bg).max(axis=2) <= 9
    lab, _ = ndimage.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fg = ~np.isin(lab, edge[edge > 0])
    fg = ndimage.binary_opening(fg, iterations=1)
    parts, n = ndimage.label(ndimage.binary_dilation(fg, iterations=3))
    cell = np.zeros((H, W), int)
    for i, sl in enumerate(ndimage.find_objects(parts), 1):
        m = (parts[sl] == i) & fg[sl]
        if m.sum() < 220: continue
        y, x = ndimage.center_of_mass(m)
        c = min(cols - 1, int((x + sl[1].start) * cols / W)); r = min(rows - 1, int((y + sl[0].start) * rows / H))
        cell[sl][m] = r * cols + c + 1
    res = []
    for k in range(cols * rows):
        m = cell == k + 1
        ys, xs = np.where(m)
        assert len(ys), (name, k)
        box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        a = np.dstack([rgb[box], np.where(m[box], 255, 0)]).astype(np.uint8)
        res.append(Image.fromarray(a, 'RGBA'))
    return res

def square(im, size):
    s = int(max(im.size) * 1.06)
    c = Image.new('RGBA', (s, s))
    c.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    return c.resize((size, size), Image.LANCZOS)

ICONS = [('nori-icons-1-shop.png', 4, 3, 'bunsik cake_shop ice_cream_shop choco_factory bungeoppang tanghulu_shop flower_shop hair_salon pizza_oven magic_puzzle memory_cards reverse_maze'),
         ('nori-icons-2-puzzle.png', 4, 3, 'block_puzzle math_scale gugudan_meteor spot_diff fruit_peel fishing jump_rope post_office snowball_roll treasure_mole snack_time balloon_pop'),
         ('nori-icons-3-action.png', 5, 2, 'stepping_stones starlight_piano bubble_shooter cup_shuffle cloud_jump bubble_bath animal_relay fruit_basket starlight_escape panihouse_treasure')]
ART = [('game01-bunsik-food.png', 3, 3, 'tteokbokki tteokkochi eomuk sundae gimbap twigim ramen juice danmuji'),
       ('game01-bunsik-customers.png', 4, 2, 'cust_somi cust_mom cust_boy cust_granny pot_tteok pot_eomuk coin heart'),
       ('game02-cake-bakery.png', 3, 3, 'sheet_vanilla sheet_berry sheet_choco cake_cream cake_choco cake_blue cake_slice cupcake giftbox'),
       ('game02-cake-decor.png', 3, 3, 'bag_white bag_pink strawberry blueberry candle sprinkle cherry macaron rollingpin'),
       ('game03-icecream-menu.png', 3, 3, 'cone cup ice_vanilla ice_berry ice_mint ice_choco sundae_ice soda waffle'),
       ('game04-choco-items.png', 3, 3, 'cacao melted heartmold chocobar truffle bear whiteberry cocoa chocobox'),
       ('game05-bungeo-items.png', 3, 3, 'mold batter redbean custard bungeo bungeo_burnt paperbag yuzu bcoin')]
USE = set('tteokbokki gimbap eomuk pot_tteok cust_somi cust_mom cust_boy cust_granny coin heart sheet_vanilla sheet_berry sheet_choco giftbox bag_white bag_pink strawberry sprinkle cherry cone ice_vanilla ice_berry ice_mint ice_choco melted truffle heartmold mold batter redbean bungeo bungeo_burnt'.split())

for name, c, r, ids in ICONS:
    for i, im in zip(ids.split(), cut(name, c, r)):
        square(im, 216).save(f'{out}/icons/{i}.png', optimize=True)
for name, c, r, ids in ART:
    for i, im in zip(ids.split(), cut(name, c, r)):
        if i not in USE: continue
        if i.startswith('ice_'):      # 콘 위의 아이스크림 덩어리만
            im = im.crop((0, 0, im.width, int(im.height * .52))); im = im.crop(im.getbbox())
            im.save(f'{out}/art/scoop_{i[4:]}.webp', lossless=True)
            im = cut(name, c, r)[ids.split().index(i)]
        if i.startswith('sheet_') or i == 'cone':   # 겹쳐 쌓는 그림은 여백 없이
            im.save(f'{out}/art/{i}.webp', lossless=True)
        else:
            square(im, 192).save(f'{out}/art/{i}.webp', quality=92)
for n, k in [('game01-bunsik-bg', 'bunsik'), ('game02-cake-bg', 'cake'), ('game03-icecream-bg', 'icecream'), ('game04-choco-bg', 'choco'), ('game05-bungeo-bg', 'bungeo')]:
    Image.open(os.path.join(src, n + '.png')).convert('RGB').save(f'{out}/art/bg_{k}.webp', quality=82)
