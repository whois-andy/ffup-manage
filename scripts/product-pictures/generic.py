import numpy as np
from PIL import Image, ImageFilter
exec(open('finalize.py').read().split("for f in sorted(glob.glob('raw/*.img')):")[0])

GEN = {
 'jnr-18k-peach-mango-pineapple': ((255,153,51),(255,209,102)),
 'jnr-18k-frosted-mint-burst':    ((32,201,180),(190,245,236)),
 'jnr-18k-sparkling-cherry':      ((176,18,48),(255,92,120)),
 'jnr-18k-blue-cocoa-mousseux':   ((52,96,170),(122,78,52)),
 'jnr-18k-watermelon-rooty-fizz': ((255,77,109),(46,194,126)),
 'jnr-18k-strawberry-redbull':    ((226,48,64),(29,53,120)),
 'jnr-18k-redbull-classic':       ((29,63,170),(200,206,216)),
 'jnr-10k-strawberry-grape':      ((226,48,64),(110,40,170)),
}
def gradient(w, h, top, bottom):
    t = np.linspace(0, 1, h)[:, None, None]
    g = np.array(top)[None, None, :] * (1 - t) + np.array(bottom)[None, None, :] * t
    g = np.repeat(g, w, axis=1)
    # soft vertical shading: darker at the sides, highlight left of centre
    x = np.linspace(-1, 1, w)[None, :, None]
    shade = 1 - 0.28 * x**2 + 0.10 * np.exp(-((x + 0.35) / 0.12) ** 2)
    return np.clip(g * shade, 0, 255).astype(np.uint8)

for slug, (top, bottom) in GEN.items():
    is10 = slug.startswith('jnr-10k')
    tmpl = T10s if is10 else T18s
    w, h = (176, 648) if is10 else (228, 512)
    body = Image.fromarray(gradient(w, h, top, bottom))
    if not is10:
        top_h = round(h * GLASS_TOP)
        body.paste(GLASS.resize((w, top_h + 2), Image.LANCZOS).crop((0, 0, w, top_h)), (0, 0))
    else:
        # mouthpiece / cap in the darker colour, like the real Alien
        cap = round(h * 0.13)
        body.paste(Image.new('RGB', (w, cap), tuple(int(c * 0.85) for c in top)), (0, 0))
    # real screen + chrome base (18K) / ribbed base (10K) from a real device
    if is10:
        src = Image.open('raw/jnr-10k-blueberry-kiwi.img').convert('RGB').crop((312, 113, 489, 761)).resize((w, h))
        y0 = round(h * 0.955)
    else:
        src = Image.open('raw/jnr-18k-cherry-cola.img').convert('RGB').crop((478, 164, 706, 676)).resize((w, h))
    if is10:
        body.paste(src.crop((0, y0, w, h)), (0, y0))
    else:
        sx0, sy0, sx1, sy1 = round(w*.139), round(h*.787), round(w*.811), round(h*.897)
        body.paste(src.crop((sx0, sy0, sx1, sy1)), (sx0, sy0))      # the screen
        body.paste(src.crop((0, sy1, w, h)), (0, sy1))               # the chrome base
    rgba = body.convert('RGBA'); rgba.putalpha(tmpl.resize((w, h), Image.LANCZOS))
    scale = VAPE_H / h
    rgba = rgba.resize((round(w * scale), VAPE_H), Image.LANCZOS)
    out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    out.alpha_composite(rgba, ((CANVAS - rgba.width) // 2, (CANVAS - VAPE_H) // 2))
    out.save(f'final/{slug}.webp', 'WEBP', quality=86, method=6)
    print(slug)
