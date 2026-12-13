# Product pictures

How `public/products/*.webp` were made (run in a Python env with `pip install "rembg[cpu]" scipy pillow`):

1. `sources.py`: which vapeseurope.com photo belongs to which flavor. Download each to `raw/<slug>.img`.
2. `cut.py isnet-general-use`: rough cut-out of the vape from each ad (used to get the exact outline and position).
3. `finalize.py`: one shared outline per model (Alien 10K, Falcon X 18K), neutral glass mouthpiece on the 18K,
   every vape the same height and centred on a 600×600 transparent canvas.
4. `generic.py`: plain pictures in the flavor's colours for flavors that have no photo online.
5. `user_photos.py`: the same treatment for photos sent by the owner (exact vape box per photo).

New flavor with its own photo: just upload it in the app (Produits → Modifier → Importer une photo).
