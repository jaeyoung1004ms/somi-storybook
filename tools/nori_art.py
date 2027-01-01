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
       ('game05-bungeo-items.png', 3, 3, 'mold batter redbean custard bungeo bungeo_burnt paperbag yuzu bcoin'),
       ('game06-tanghulu-items.png', 3, 3, 'skew_strawberry skew_shine skew_orange candy_strawberry candy_shine candy_mix sugarpot candycup tcoin'),
       ('game07-flower-items.png', 3, 3, 'tulip sunflower lavender rose_bunch daisy_bunch lilac_bunch basket wrapping letter'),
       ('game08-salon-items.png', 3, 3, 'scissors comb dryer shampoo dye iron ribbon tiara pin'),
       ('game09-pizza-items.png', 3, 3, 'dough sauce cheese pepperoni veggie pizza peel pizzabox cola'),
       ('game10-gem-items.png', 3, 3, 'gem_ruby gem_sapphire gem_emerald gem_star gem_amethyst gem_shell gem_rainbow wand chest'),
       ('game11-memory-items.png', 3, 3, 'm_back m_rabbit m_cat m_moon m_mushroom m_heart m_potion m_owl m_match'),
       ('game12-maze-items.png', 3, 3, 'z_rabbit z_carrot z_bush z_stone z_flag z_portal z_compass z_hedgehog z_crown'),
       ('game13-block-items.png', 3, 3, 'blk_coral blk_sky blk_yellow blk_mint blk_lavender blk_peach blk_rainbow bomb hammer'),
       ('game14-scale-items.png', 3, 3, 'scale weight_s weight_l apple pineapple watermelon bluepotion s_star s_shield'),
       ('game15-gugudan-items.png', 3, 3, 'met_yellow met_pink met_blue g_moon g_cloud telescope g_wand g_shield medal'),
       ('game16-spot-items.png', 3, 3, 'p_loupe p_circle p_goldloupe p_butterfly p_ladybug p_duck p_teacup p_mushroom p_star'),
       ('game17-fruit-items.png', 3, 3, 'f_apple f_slice f_orange f_peach f_banana f_grape f_knife f_starfruit f_splash'),
       ('game18-fishing-items.png', 3, 3, 'r_goldfish r_trout r_koi r_jelly r_boot r_rod r_bobber r_bucket r_bait'),
       ('game19-jumprope-items.png', 3, 3, 'j_ready j_jump j_dizzy j_rope j_goldrope j_whistle j_bottle j_heart j_coin'),
       ('game20-post-items.png', 3, 3, 'o_heart o_air o_card o_parcel o_gift o_redbox o_bluebox o_stamp o_bell')]
USE = set('tteokbokki gimbap eomuk pot_tteok cust_somi cust_mom cust_boy cust_granny coin heart sheet_vanilla sheet_berry sheet_choco giftbox bag_white bag_pink strawberry sprinkle cherry cone ice_vanilla ice_berry ice_mint ice_choco melted truffle heartmold mold batter redbean bungeo bungeo_burnt candy_mix sugarpot sunflower tulip basket wrapping ribbon tiara comb scissors dryer dough sauce cheese pepperoni pizza peel pizzabox gem_ruby gem_sapphire gem_emerald gem_star gem_amethyst gem_shell wand chest '
          'm_back m_rabbit m_cat m_moon m_mushroom m_heart m_owl z_rabbit z_bush z_flag z_compass z_crown '
          'blk_coral blk_sky blk_yellow blk_mint blk_lavender blk_peach blk_rainbow '
          'scale weight_s weight_l apple pineapple watermelon s_star s_shield '
          'met_yellow met_pink met_blue g_moon g_cloud telescope g_shield medal '
          'p_loupe p_circle p_butterfly p_ladybug p_duck p_teacup p_mushroom p_star f_apple f_slice f_orange f_peach f_banana f_grape f_knife f_starfruit f_splash r_goldfish r_trout r_koi r_jelly r_boot r_rod r_bobber r_bucket j_ready j_jump j_dizzy j_rope j_whistle j_heart o_heart o_air o_card o_parcel o_gift o_redbox o_bluebox o_stamp o_bell m_potion z_hedgehog'.split())

have = lambda n: os.path.exists(os.path.join(src, n))   # 폴더에 있는 시트만 자름
for name, c, r, ids in [a for a in ICONS if have(a[0])]:
    for i, im in zip(ids.split(), cut(name, c, r)):
        square(im, 216).save(f'{out}/icons/{i}.png', optimize=True)
for name, c, r, ids in [a for a in ART if have(a[0])]:
    for i, im in zip(ids.split(), cut(name, c, r)):
        if i not in USE: continue
        if i.startswith('ice_'):      # 콘 위의 아이스크림 덩어리만
            im = im.crop((0, 0, im.width, int(im.height * .52))); im = im.crop(im.getbbox())
            im.save(f'{out}/art/scoop_{i[4:]}.webp', lossless=True)
            im = cut(name, c, r)[ids.split().index(i)]
        if i.startswith('sheet_') or i in ('cone', 'dough', 'pizza', 'm_back', 'scale'):   # 겹쳐 쌓는 그림은 여백 없이
            im.save(f'{out}/art/{i}.webp', lossless=True)
        else:
            square(im, 192).save(f'{out}/art/{i}.webp', quality=92)
# 낱개로 쓰는 것: (원래 그림, 잘라 낼 비율 왼 위 오른 아래)
PIECES = {'one_strawberry': ('skew_strawberry', (.50, 0, 1, .46)), 'one_shine': ('skew_shine', (.42, 0, 1, .56)),
          'one_orange': ('skew_orange', (.50, 0, 1, .44)), 'one_rose': ('rose_bunch', (.28, 0, .72, .34)),
          'mushroom': ('veggie', (0, 0, .56, 1))}
for new, (old, box) in PIECES.items():
    for name, c, r, ids in ART:
        if old not in ids.split() or not have(name): continue
        im = cut(name, c, r)[ids.split().index(old)]
        im = im.crop(tuple(int(v * im.size[i % 2]) for i, v in enumerate(box)))
        a = np.array(im)
        lab, n = ndimage.label(a[:, :, 3] > 0)                  # 가장 큰 덩어리만
        big = 1 + np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)))
        a[:, :, 3] = np.where(lab == big, a[:, :, 3], 0)
        im = Image.fromarray(a)
        square(im.crop(im.getbbox()), 192).save(f'{out}/art/{new}.webp', quality=92)
if have('game06-tanghulu-items.png'):                           # 청포도 색을 돌려 보라 포도
    g = np.array(Image.open(f'{out}/art/one_shine.webp').convert('RGBA'))
    hsv = np.array(Image.fromarray(g[:, :, :3]).convert('HSV'))
    hsv[:, :, 0] = (hsv[:, :, 0].astype(int) + 150) % 256
    rgb = np.array(Image.fromarray(hsv, 'HSV').convert('RGB'))
    Image.fromarray(np.dstack([rgb, g[:, :, 3]])).save(f'{out}/art/one_grape.webp', quality=92)

for n, k in [('game01-bunsik-bg', 'bunsik'), ('game02-cake-bg', 'cake'), ('game03-icecream-bg', 'icecream'), ('game04-choco-bg', 'choco'), ('game05-bungeo-bg', 'bungeo'), ('game06-tanghulu-bg', 'tanghulu'),
             ('game07-flower-bg', 'flower'), ('game08-salon-bg', 'salon'), ('game09-pizza-bg', 'pizza'), ('game10-gem-bg', 'gem'),
             ('game11-memory-bg', 'memory'), ('game12-maze-bg', 'maze'), ('game13-block-bg', 'block'), ('game14-scale-bg', 'scale'), ('game15-gugudan-bg', 'gugudan'),
             ('game16-spot-bg', 'spot'), ('game17-fruit-bg', 'fruit'), ('game18-fishing-bg', 'fishing'), ('game19-jumprope-bg', 'jumprope'), ('game20-post-bg', 'post')]:
    if have(n + '.png'): Image.open(os.path.join(src, n + '.png')).convert('RGB').save(f'{out}/art/bg_{k}.webp', quality=82)
