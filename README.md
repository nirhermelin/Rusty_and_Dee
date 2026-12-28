# Southwest Florida K9 Services: redesign preview

Static site: plain HTML, one stylesheet, two small scripts, no libraries. `dog.js` draws the 3D shepherd live in the hero from the shapes in `dog-model.js` (about 1.3 MB, loaded last); the pictures in `img/` are the same dog, used in the training cards and wherever 3D is not available. Movement stops for visitors whose device is set to reduce motion. Vercel needs no build step: the HTML is already generated.

## Put it on Vercel
1. vercel.com > Add New > Project > "Deploy without Git" (or drag this folder onto vercel.com/new), or run `npx vercel` inside this folder.
2. Framework preset: Other. No build command. Output directory: the folder itself.

## Before it replaces the live site
- Once the owner approves: remove the `noindex` meta tag (in `build.py`, then rebuild) and `robots.txt`.
- The forms open the visitor's email app addressed to the kennel. Swap for a form service if the owner prefers.
- Photos load from the current site's image host. Copy them into this folder (with the owner's OK) before the old site is switched off, or they will break.
- Swap the drawn K9 patch for the logo file if the owner wants it.

## Confirm with the owner
- Founding year: this design says "since 2004", as his home page and Facebook do. His About page says 1996.
- That Rusty's FDLE / USPCA / NPCA instructor and evaluator roles are worded the way he wants.
- Prices: only boarding ($23 a night) and board and train ($100 a day) are published today. Add class prices if he agrees.
- Review quotes on the home page are short exact excerpts from public Google reviews, linked to the full reviews.
- Who controls the domain name (the current agency or the owner).

To regenerate pages after copy edits: `python3 build.py <folder>`. `.vercelignore` keeps `build.py` and this file off the public site.
