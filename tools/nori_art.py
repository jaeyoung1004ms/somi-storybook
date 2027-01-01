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
       ('game20-post-items.png', 3, 3, 'o_heart o_air o_card o_parcel o_gift o_redbox o_bluebox o_stamp o_bell'),
       ('game21-snowball-items.png', 3, 3, 'n_small n_mid n_big n_man n_carrot n_log n_ice n_mitten n_flake'),
       ('game22-mole-items.png', 3, 3, 'd_mole d_king d_dizzy d_hammer d_hole d_bomb d_gem d_coins d_heart'),
       ('game23-snack-items.png', 3, 3, 'k_cookie k_milk k_candy k_cupcake k_chips k_book k_alert k_owl k_star'),
       ('game24-balloon-items.png', 3, 3, 'b_pink b_yellow b_sky b_heart b_star b_green b_dart b_pop b_coin'),
       ('game25-bridge-items.png', 3, 3, 't_moss t_lily t_crack t_log t_frog t_lotus t_splash t_acorn t_clover'),
       ('game26-piano-items.png', 3, 3, 'q_pink q_sky q_star q_piano q_clef q_moon q_burst q_metro q_trophy'),
       ('game27-bubble-items.png', 3, 3, 'u_coral u_sky u_yellow u_mint u_lavender u_rainbow u_cannon u_pop u_shell'),
       ('game28-cup-items.png', 3, 3, 'c_red c_sky c_yellow c_bead c_cherry c_wand c_dust c_ring c_coin'),
       ('game29-cloud-items.png', 3, 3, 'w_white w_pink w_dark w_balloon w_plane w_wstar w_star w_rainbow w_dove'),
       ('game30-bath-items.png', 3, 3, 'h_duck h_soap h_puff h_bubble h_shampoo h_towel h_bucket h_steam h_brush'),
       ('game31-relay-items.png', 3, 3, 'e_rabbit e_shiba e_turtle e_baton e_flag e_hurdle e_drink e_trophy e_wind'),
       ('game32-basket-items.png', 3, 3, 'i_basket i_apple i_berry i_orange i_pear i_cherry i_gold i_worm i_leaf'),
       ('game33-escape-items.png', 3, 3, 'x_key x_lock x_chest x_lantern x_scroll x_orb x_scope x_glass x_star'),
       ('game34-treasure-items.png', 3, 3, 'y_teddy y_tiara y_locket y_watch y_box y_cup y_diamond y_coins y_lens')]
USE = set('tteokbokki gimbap eomuk pot_tteok cust_somi cust_mom cust_boy cust_granny coin heart sheet_vanilla sheet_berry sheet_choco giftbox bag_white bag_pink strawberry sprinkle cherry melted truffle heartmold mold batter redbean bungeo bungeo_burnt candy_mix sugarpot sunflower tulip basket wrapping ribbon tiara comb scissors dryer dough sauce cheese pepperoni pizza peel pizzabox gem_ruby gem_sapphire gem_emerald gem_star gem_amethyst gem_shell wand chest '
          'm_back m_rabbit m_cat m_moon m_mushroom m_heart m_owl z_rabbit z_bush z_flag z_compass z_crown '
          'blk_coral blk_sky blk_yellow blk_mint blk_lavender blk_peach blk_rainbow '
          'scale weight_s weight_l apple pineapple watermelon s_star s_shield '
          'met_yellow met_pink met_blue g_moon g_cloud telescope g_shield medal '
          'p_loupe p_circle p_butterfly p_ladybug p_duck p_teacup p_mushroom p_star f_apple f_slice f_orange f_peach f_banana f_grape f_knife f_starfruit f_splash r_goldfish r_trout r_koi r_jelly r_boot r_rod r_bobber r_bucket j_ready j_jump j_dizzy j_rope j_whistle j_heart o_heart o_air o_card o_parcel o_gift o_redbox o_bluebox o_stamp o_bell m_potion z_hedgehog '
          'n_small n_mid n_big n_man n_log n_ice n_mitten n_flake d_mole d_king d_hammer d_hole d_bomb d_gem d_heart k_cookie k_milk k_candy k_cupcake k_chips k_book k_alert k_owl b_pink b_yellow b_sky b_green b_pop t_moss t_lily t_log t_frog t_splash q_pink q_sky q_star q_piano u_coral u_sky u_yellow u_mint c_red c_bead w_white w_pink w_wstar w_balloon h_duck e_rabbit e_shiba e_turtle e_baton e_hurdle e_flag i_basket i_apple i_berry i_orange i_cherry i_gold i_worm x_key x_lock x_chest x_lantern x_scroll x_orb x_scope x_star y_teddy y_tiara y_locket y_watch y_box y_cup'.split())

have = lambda n: os.path.exists(os.path.join(src, n))   # 폴더에 있는 시트만 자름
for name, c, r, ids in [a for a in ICONS if have(a[0])]:
    for i, im in zip(ids.split(), cut(name, c, r)):
        square(im, 216).save(f'{out}/icons/{i}.png', optimize=True)
for name, c, r, ids in [a for a in ART if have(a[0])]:
    for i, im in zip(ids.split(), cut(name, c, r)):
        if i not in USE: continue
        if i[:2] in ('b_', 't_', 'w_') and i != 'w_wstar':   # 풍선·돌·구름은 여백 없이
            im.save(f'{out}/art/{i}.webp', lossless=True); continue
        if i.startswith('sheet_') or i in ('dough', 'pizza', 'm_back', 'scale'):   # 겹쳐 쌓는 그림은 여백 없이
            im.save(f'{out}/art/{i}.webp', lossless=True)
        else:
            square(im, 192).save(f'{out}/art/{i}.webp', quality=92)
# 케이크 크림 덮개, 아이스크림 스쿱, 빈 콘, 콘 받침대(뒤)와 콘을 감싸는 앞 테(holder_front)
if have('fix-cake-icecream-parts.png'):
    P = cut('fix-cake-icecream-parts.png', 3, 3)
    for n, im in zip('cap_white cap_pink cap_mint scoop_berry scoop_vanilla scoop_choco scoop_mint cone holder'.split(), P):
        if n == 'holder':
            a = np.array(im); bg = np.array(Image.open(os.path.join(src, 'fix-cake-icecream-parts.png')).convert('RGB').getpixel((2, 2))).astype(int)
            lab, k = ndimage.label(np.abs(a[:, :, :3].astype(int) - bg).max(axis=2) <= 12)   # 고리 구멍
            big = 1 + np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, k + 1)))
            hole = ndimage.binary_dilation(lab == big) & (np.abs(a[:, :, :3].astype(int) - bg).max(axis=2) <= 40)
            a[:, :, 3][hole] = 0; im = Image.fromarray(a)
            f = a.copy(); ys = np.where(hole)[0]; f[:int(ys.mean()), :, 3] = 0; f[int(ys.max() + (ys.max() - ys.min()) * .9):, :, 3] = 0
            Image.fromarray(f).save(f'{out}/art/holder_front.webp', lossless=True)
            print('holder', im.size, 'hole', np.where(hole)[1].min(), np.where(hole)[1].max(), ys.min(), ys.max())
        print(n, im.size); im.save(f'{out}/art/{n}.webp', lossless=True)
# 케이크 위 토핑 판. 크림 덮개 윗면에 맞춘 그림: 빵 너비 = 200px, 윗면 가운데 = (100, 64)
from PIL import ImageDraw
def top_layers():
    # 딸기: 꼭지를 떼고 뾰족한 쪽을 위로 세운 모양 (작게 그려 두 배로 키운 도트)
    W, H = 19, 21
    yy, xx = np.mgrid[0:H, 0:W]
    v = (yy - 1) / (H - 3)                                   # 0 = 뾰족한 끝, 1 = 평평한 밑
    half = 8.2 * np.where(v < .72, np.sin(np.clip(v, 0, .72) / .72 * np.pi / 2) ** .8, 1 - ((v - .72) / .28) ** 2 * .3)
    body = (v >= 0) & (v <= 1) & (np.abs(xx - 9) <= half + .35)
    a = np.zeros((H, W, 4), np.uint8)
    a[body] = (232, 62, 66, 255)
    a[body & (xx - 9 > half * .45)] = (199, 40, 52, 255)                     # 그늘
    a[body & (v > .9)] = (199, 40, 52, 255)
    for x, y in [(7, 6), (6, 7), (6, 8), (5, 10)]:                           # 반짝임
        a[y, x] = (255, 160, 160, 255)
    for x, y in [(9, 4), (11, 7), (8, 10), (13, 11), (5, 14), (10, 14), (14, 15), (7, 17), (12, 18)]:  # 씨
        a[y, x] = (255, 216, 102, 255)
    a[ndimage.binary_dilation(body) & ~body] = (130, 30, 35, 255)
    o = Image.fromarray(a).resize((W * 2, H * 2), Image.NEAREST)
    im = Image.new('RGBA', (200, 132)); d = ImageDraw.Draw(im)
    for x, y in [(100, 53), (60, 66), (140, 66), (79, 85), (121, 85)]:        # y = 딸기 바닥, 뒤부터
        d.ellipse((x - 19, y - 6, x + 19, y + 5), fill=(90, 42, 26, 55))
        im.alpha_composite(o, (x - o.width // 2, y - o.height))
    im.save(f'{out}/art/strawberry_top.webp', lossless=True)
    # 별사탕: 작은 별을 윗면 전체에 고루
    im = Image.new('RGBA', (200, 132)); d = ImageDraw.Draw(im)
    col = [((255, 212, 59), (196, 127, 23)), ((255, 143, 171), (194, 70, 110)), ((116, 192, 252), (40, 110, 180))]
    for k in range(34):                                                      # 해바라기 씨 배열
        t = k * 2.39996; q = ((k + .5) / 34) ** .5
        x, y = 100 + np.cos(t) * q * 80, 62 + np.sin(t) * q * 36
        rad = (5, 4, 4.5)[k % 3]
        pts = [(x + np.sin(i * np.pi / 5) * (rad if i % 2 == 0 else rad * .5), y - np.cos(i * np.pi / 5) * (rad if i % 2 == 0 else rad * .5)) for i in range(10)]
        d.polygon([(px + 1, py + 1) for px, py in pts], fill=(90, 42, 26, 60))
        d.polygon(pts, fill=col[(k * 2 + k // 5) % 3][0], outline=col[(k * 2 + k // 5) % 3][1])
    im.save(f'{out}/art/sprinkle_top.webp', lossless=True)
top_layers()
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
             ('game16-spot-bg', 'spot'), ('game17-fruit-bg', 'fruit'), ('game18-fishing-bg', 'fishing'), ('game19-jumprope-bg', 'jumprope'), ('game20-post-bg', 'post'), ('game21-snowball-bg', 'snowball'), ('game22-mole-bg', 'mole'), ('game23-snack-bg', 'snack'), ('game24-balloon-bg', 'balloon'), ('game25-bridge-bg', 'bridge'), ('game26-piano-bg', 'piano'), ('game27-bubble-bg', 'bubble'), ('game28-cup-bg', 'cup'), ('game29-cloud-bg', 'cloud'), ('game30-bath-bg', 'bath'), ('game31-relay-bg', 'relay'), ('game32-basket-bg', 'basket'), ('game33-escape-bg', 'escape'), ('game34-treasure-bg', 'treasure')]:
    if have(n + '.png'): Image.open(os.path.join(src, n + '.png')).convert('RGB').save(f'{out}/art/bg_{k}.webp', quality=82)
