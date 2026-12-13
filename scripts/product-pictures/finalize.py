import glob, os, numpy as np
from PIL import Image, ImageFilter

BOX18 = {'cherry-peach-lemonade','hawaii','lady-killa','triple-melon','watermelon-lychee'}
CANVAS, VAPE_H = 600, 540

def frac_bbox(slug, W, H):
    if slug.startswith('jnr-10k'):
        if W == 793: return (308, 110, 486, 758)
        return (312, 113, 488, 760)
    if slug[8:] in BOX18:
        return (round(.266*W), round(.236*H), round(.569*W), round(.920*H))
    return (479, 165, 704, 675)

def template(slug_src, bbox):
    """Alpha of a clean cutout, cropped to its bbox (in raw-image coordinates)."""
    W, H = Image.open(f'raw/{slug_src}.img').size
    # cut/ images are crops starting at region origin
    x0f, y0f = ((0.34, 0.05) if slug_src.startswith('jnr-10k') else (0.52, 0.14))
    a = Image.open(f'cut/{slug_src}.png').split()[3]
    ox, oy = int(x0f*W), int(y0f*H)
    return a.crop((bbox[0]-ox, bbox[1]-oy, bbox[2]-ox+1, bbox[3]-oy+1))

T10 = template('jnr-10k-blueberry-kiwi', (312, 113, 488, 760))
T18 = template('jnr-18k-cherry-cola', (478, 164, 705, 675))
# Solid silhouette: everything inside the outline counts, soft edge kept.
def solid(t):
    a = np.array(t).astype(np.float32)
    inside = a > 40
    from scipy import ndimage
    inside = ndimage.binary_fill_holes(inside)
    edge = np.array(Image.fromarray((inside*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))
    return Image.fromarray(edge)
T10s, T18s = solid(T10), solid(T18)

# Neutral clear-glass mouthpiece for the 18K (the ads show their background through it).
GLASS_TOP = 0.097   # fraction of the vape height above the coloured body
_g = Image.open('raw/jnr-18k-cherry-cola.img').convert('L').crop((478, 164, 706, 676))
_g = _g.crop((0, 0, _g.width, round(_g.height * GLASS_TOP) + 2))
_g = _g.point(lambda v: int(255 - (255 - v) * 0.85))
GLASS = Image.merge('RGB', (_g, _g, _g))

for f in sorted(glob.glob('raw/*.img')):
    slug = os.path.basename(f)[:-4]
    im = Image.open(f).convert('RGB'); W, H = im.size
    bb = frac_bbox(slug, W, H)
    crop = im.crop((bb[0], bb[1], bb[2]+1, bb[3]+1))
    if slug.startswith('jnr-18k'):
        top_h = round(crop.height * GLASS_TOP)
        crop.paste(GLASS.resize((crop.width, top_h + 2), Image.LANCZOS).crop((0, 0, crop.width, top_h)), (0, 0))
    mask = (T10s if slug.startswith('jnr-10k') else T18s).resize(crop.size, Image.LANCZOS)
    rgba = crop.convert('RGBA'); rgba.putalpha(mask)
    # same height for every vape, centred
    scale = VAPE_H / rgba.height
    rgba = rgba.resize((round(rgba.width*scale), VAPE_H), Image.LANCZOS)
    out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    out.alpha_composite(rgba, ((CANVAS-rgba.width)//2, (CANVAS-VAPE_H)//2))
    out.save(f'final/{slug}.webp', 'WEBP', quality=86, method=6)
    print(slug, os.path.getsize(f'final/{slug}.webp')//1024, 'KB')
