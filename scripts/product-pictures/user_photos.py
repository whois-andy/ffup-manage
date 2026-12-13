from PIL import Image
exec(open('finalize.py').read().split("for f in sorted(glob.glob('raw/*.img')):")[0])
BOXES = {   # exact vape box in each photo you sent (pixels)
 'jnr-18k-peach-mango-pineapple': ('user/peach-mango-pineapple.png', (380, 216, 654, 848)),
 'jnr-18k-frosted-mint-burst':    ('user/frosted-mint-burst.png',    (376, 181, 671, 830)),
 'jnr-18k-sparkling-cherry':      ('user/sparkling-cherry.png',      (409,  99, 909, 1220)),
 'jnr-18k-watermelon-rooty-fizz': ('user/watermelon-rooty-fizz.png', (232, 254, 467, 782)),
 'jnr-18k-strawberry-redbull':    ('user/strawberry-redbull.png',    (461, 281, 781, 1024)),
}
for slug, (path, bb) in BOXES.items():
    crop = Image.open(path).convert('RGB').crop((bb[0], bb[1], bb[2] + 1, bb[3] + 1))
    top_h = round(crop.height * GLASS_TOP)
    crop.paste(GLASS.resize((crop.width, top_h + 2), Image.LANCZOS).crop((0, 0, crop.width, top_h)), (0, 0))
    rgba = crop.convert('RGBA'); rgba.putalpha(T18s.resize(crop.size, Image.LANCZOS))
    rgba = rgba.resize((round(rgba.width * VAPE_H / rgba.height), VAPE_H), Image.LANCZOS)
    out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    out.alpha_composite(rgba, ((CANVAS - rgba.width) // 2, (CANVAS - VAPE_H) // 2))
    out.save(f'final/{slug}.webp', 'WEBP', quality=86, method=6)
    print(slug)
