# Peças da marca nova (letras "vespro" pintadas) para os e-mails e os ícones do site.
# Fontes (fora do repositório): pasta "logos-novas/escolhida" com vespro-transparente.png e vespro-quadrada.png.
# Rodar: python scripts/marca.py "<pasta escolhida>"
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX, MAIL, BRAND = (os.path.join(ROOT, 'public', 'img', *p) for p in (('tex',), ('email', 'brand'), ('brand',)))
os.makedirs(MAIL, exist_ok=True)
GOLD = (217, 184, 120)
logo = Image.open(os.path.join(SRC, 'vespro-transparente.png')).convert('RGBA')
quad = Image.open(os.path.join(SRC, 'vespro-quadrada.png')).convert('RGB')
tex = lambda f: Image.open(os.path.join(TEX, f))


def soft_light(cb, cs):
    """Mesma conta do background-blend-mode: soft-light do site (cb = cor, cs = textura)."""
    d = np.where(cb <= .25, ((16 * cb - 12) * cb + 4) * cb, np.sqrt(cb))
    return np.where(cs <= .5, cb - (1 - 2 * cs) * cb * (1 - cb), cb + (2 * cs - 1) * (d - cb))


def put(bg, mark, cx, cy, w, blur):
    m = mark.resize((w, round(w * mark.height / mark.width)), Image.LANCZOS)
    x, y = round(cx - m.width / 2), round(cy - m.height / 2)
    sh = Image.new('L', bg.size, 0)
    sh.paste(m.split()[3].point(lambda v: int(v * .75)), (x, y + max(1, blur // 2)))
    out = Image.composite(Image.new('RGB', bg.size, (1, 3, 8)), bg, sh.filter(ImageFilter.GaussianBlur(blur)))
    out.paste(m, (x, y), m)
    return out


# --- e-mails (jpg e png: webp não abre em todo programa de e-mail)
paint = quad.crop((0, 1400, 2000, 2000)).resize((1200, 360), Image.LANCZOS)
put(paint, logo, 600, 190, 470, 12).save(os.path.join(MAIL, 'topo.jpg'), quality=84, optimize=True)
l = logo.resize((280, round(280 * logo.height / logo.width)), Image.LANCZOS)
l.save(os.path.join(MAIL, 'vespro.png'), optimize=True)
navy = np.asarray(tex('impasto-navy.webp').convert('RGB'), float)
Image.fromarray((navy * .18 + np.array([4, 7, 12]) * .82).round().astype('uint8')).save(os.path.join(MAIL, 'fundo.jpg'), quality=86, optimize=True)
shade = np.asarray(tex('impasto-shade-soft.webp').convert('RGB'), float) / 255
gold = Image.fromarray((soft_light(np.array(GOLD) / 255, shade) * 255).round().clip(0, 255).astype('uint8'))
gold.save(os.path.join(MAIL, 'tinta.jpg'), quality=84, optimize=True)
stroke = tex('mask-stroke.png').convert('RGBA').split()[3]
_, y0, _, y1 = stroke.point(lambda v: 255 * (v > 200)).crop((60, 0, 540, 160)).getbbox()
for name, h in (('', 46), ('-p', 34)):
    W, H = 6 * 3, h * 3
    for side, box in (('e', (0, y0 + 2, 60, y1 - 2)), ('d', (540, y0 + 2, 600, y1 - 2))):
        cap = gold.resize((720, 720), Image.LANCZOS).crop((0, 0, W, H)).convert('RGBA')
        cap.putalpha(stroke.crop(box).resize((W, H), Image.LANCZOS))
        cap.save(os.path.join(MAIL, f'botao{name}-{side}.png'), optimize=True)
div = tex('mask-divider.png').convert('RGBA').split()[3].resize((1072, 14), Image.LANCZOS)
line = Image.new('RGBA', div.size, GOLD + (0,)); line.putalpha(div.point(lambda v: int(v * .34)))
line.save(os.path.join(MAIL, 'linha.png'), optimize=True)

# --- ícones: a letra "v" da própria logo (as letras inteiras somem em 32 px)
a = np.asarray(logo)[..., 3]
lab, n = nd.label(a > 60)
size = nd.sum(a > 60, lab, range(1, n + 1))
big = [i + 1 for i in np.argsort(size)[::-1][:6]]
vi = min(big, key=lambda i: np.where(lab == i)[1].min())
near = nd.distance_transform_edt(lab != vi) < 14
others = nd.distance_transform_edt(~np.isin(lab, [b for b in big if b != vi]))
keep = near & (others > 3)
v = np.asarray(logo).copy(); v[..., 3] = np.where(keep, a, 0)
v = Image.fromarray(v); v = v.crop(v.getbbox())
bg = quad.crop((0, 1300, 700, 2000))
def icon(px, fill):
    return put(bg.resize((720, 720), Image.LANCZOS), v, 360, 366, int(720 * fill), 16).resize((px, px), Image.LANCZOS)
icon(180, .66).save(os.path.join(BRAND, 'apple-touch-icon.png'), optimize=True)
icon(32, .84).save(os.path.join(BRAND, 'favicon-32.png'), optimize=True)
icon(48, .84).save(os.path.join(ROOT, 'public', 'favicon.ico'), sizes=[(48, 48), (32, 32), (16, 16)], append_images=[icon(32, .84), icon(16, .9)])
quad.resize((512, 512), Image.LANCZOS).save(os.path.join(BRAND, 'icon-512.png'), optimize=True)
for f in sorted(os.listdir(MAIL)): print(f, os.path.getsize(os.path.join(MAIL, f)) // 1024, 'KB')
