# CLAUDE.md: NVIDIA guide

Instructions for any assistant (or person) editing this repository.

## Standing rules from the owner

1. **The last page is always the references page.** `sources.md` stays the final entry of `_data/nav.yml`. It is
   generated from `_data/sources.yml`; add a source there and its id to the `src` list of the page that uses it.
2. **The appearance selector is a paint-palette icon, icon only.** Never a label, never "Aa".
3. **Content comes first.** Every chapter has at least one figure or live lab that explains something, a
   "Check yourself", a summary for a ten-year-old with something to try, and its sources.
4. **Nothing appears out of nowhere.** The Big Picture comes first. New terms go in `_data/glossary.yml`.
5. **Numbers are honest.** A number is computed by `assets/js/core.js` (tested) or cited. Dense figures, with the number
   format named. NVIDIA's figures about itself are claims. Announced products are labelled as announced.
   Never invent a benchmark: no GPU was used to write this guide.
6. **Plain words.** Short sentences, no hype, no emoji, no small capital labels over headings.
7. **People.** One neutral, sourced sentence about any change of leadership. No gossip.

## Build and check

```bash
bundle exec jekyll build --baseurl /nvidia       # LC_ALL=C.UTF-8
node tools/test_core.js                          # lab arithmetic and the numbers quoted in chapters
python3 tools/check_site.py                      # structure, ids, links, sources-last, palette icon
python3 tools/check_code.py                      # compiles every C++ listing with nvcc from PyPI (no GPU needed)
node tools/shoot.js http://localhost:4000/nvidia # render every page at two widths (Playwright)
```

A C++ listing starts with `// name.cu` on its first line so that the checker can compile it.

## Layout

- Pages are Markdown with front matter: `title, dek, hero, quiz, ten, try, src`. The layout adds everything else.
- `_data/nav.yml` order and numbering; `dies.yml` the Die Wall and the home-page strip; `glossary.yml`; `sources.yml`.
- `assets/js/core.js` pure functions; `figs.js` figures (`V.fig`), labs (`V.lab`) and `V.dieArt`; `bigpic.js` the Big
  Picture, one drawing in millimetres centred on a single multiplier; `diewall.js` the wall.
- `assets/js/viz.js`, `kit.js`, `assets/css/kit.css` are shared with sibling guides; `site.css` is this guide's identity:
  a semiconductor databook with thumb tabs, Archivo and STIX Two. `warmth.js` is shared byte for byte.
- File names are URLs. Keep the old numbered names even where the chapter number differs.

## Footer bar and search tags

- `assets/js/footbar.js` adds Star, Bookmark, Share, Cite and the visitor count after the feedback link. The file is the same
  in every guide: change it everywhere at once.
- `_includes/seo.html` writes the canonical address, preview card and citation tags. The preview picture is
  `assets/social.png` (1200 × 630, a screenshot of the home page): retake it after a redesign.
