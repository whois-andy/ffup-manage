import sys, glob, os
import numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage

BOX18 = {'cherry-peach-lemonade','hawaii','lady-killa','triple-melon','watermelon-lychee'}
def region(slug, W, H):
    # (x0, y0, x1, y1) as fractions: generous area around the vape for each layout
    if slug.startswith('jnr-10k'):
        return (0.34, 0.05, 0.66, 0.97)
    flav = slug[len('jnr-18k-'):]
    if flav in BOX18:
        return (0.22, 0.17, 0.62, 0.96)
    return (0.52, 0.14, 0.90, 0.92)

model = sys.argv[1] if len(sys.argv) > 1 else 'birefnet-general'
sess = new_session(model)
only = sys.argv[2:] 
for f in sorted(glob.glob('raw/*.img')):
    slug = os.path.basename(f)[:-4]
    if only and not any(o in slug for o in only): continue
    im = Image.open(f).convert('RGB')
    W, H = im.size
    x0, y0, x1, y1 = region(slug, W, H)
    crop = im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
    out = remove(crop, session=sess)
    a = np.array(out)[:, :, 3]
    lab, n = ndimage.label(a > 128)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n+1))
        keep = 1 + int(np.argmax(sizes))
        m = ndimage.binary_dilation(lab == keep, iterations=2)
        arr = np.array(out); arr[:, :, 3] = np.where(m, arr[:, :, 3], 0); out = Image.fromarray(arr)
    out.save(f'cut/{slug}.png')
    print(slug, n)
