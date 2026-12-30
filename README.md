# Sawan Pandita: e-Portfolio

Plain HTML, CSS and a little JavaScript. No build step: open `index.html` in a browser to preview.

## After changing the CSS or JavaScript

Every page loads `style.css?v=...` and `main.js?v=...`. When you change one of those files, change its `v` value on all seven pages. Otherwise returning visitors can get the new page with an old saved stylesheet.

## Finish the order book project page

`orderbook.html` describes a project that is still being built. Search the file for `PLACEHOLDER` to find each spot that needs a real GitHub link, README link, graph or benchmark number. Then:

- Remove the "Still being built" note, and turn "What I want to learn" into what you learned.
- Update its card in `projects.html` (the status, the text and the GitHub link).

## Add your photos (exact file names)

Put these in `assets/img/`. Until a photo is there, the site shows a navy placeholder instead of a broken image.

| File name | Where it shows | Status |
|---|---|---|
| `hero-cricket.jpg` | Not shown right now: the home wagon wheel uses `headshot-square.jpg` instead | Added (from the cricket photoshoot) |
| `cricket-portrait.jpg` | Home "Off the field" and About cricket panel | Added |
| `headshot.jpg` and `headshot-square.jpg` | Home (center of the wagon wheel), About, Resume and Contact | Added (professional headshot, navy suit) |
| `cricket-action.jpg` | Not shown right now: its box was removed from the About cricket panel | Optional on-field action shot |
| `street.jpg` | About, next to "The surprising part" | Add a street photo (landscape) |

Keep each photo under about 500 KB. A quick resize at squoosh.app works.

## Add company logos (exact file names)

Put official logo files in `assets/img/logos/`. Each one can be `.svg` (best) or `.png` with a transparent background. Until a logo is there, the site shows the company name in bold text instead, so nothing ever looks broken.

| File name | Where it shows |
|---|---|
| `ibm.svg` / `ibm.png` | Home "Shipped at" strip and the career timeline |
| `prolaio.svg` / `prolaio.png` | Home "Shipped at" strip and the career timeline |
| `kardigan.svg` / `kardigan.png` | Home "Shipped at" strip and the career timeline |
| `ndl-white.png` | Home scrolling strip (white NDL letters) |
| `arxiv-color.svg` | Home scrolling strip (arXiv's own logo for dark backgrounds) |
| `psu-club-cricket-white.png` | Home scrolling strip (Penn State Club Cricket, white) |
| `ccl-white.png` | Home scrolling strip (Collegiate Cricket League, white with red ball) |

Logos show in grayscale and turn to full color on hover, so dark or colored versions both work.

## Add your writing PDFs (exact file names)

Put these in `assets/docs/`. Until a file is there, its button says "coming soon" instead of linking to a dead page.

- `Research_Paper_Brief.pdf`: a DS340W Research Paper Brief
- `LLM_Fingerprinting_Report.pdf`: the LLM Fingerprinting team report. Nothing links to it yet, so after adding it, add a button to that card in `projects.html`
- `Sawan_Pandita_Resume.pdf`: already included; replace it whenever your resume changes

## Publish on GitHub Pages

1. On GitHub, create a new **public** repository named exactly `sawan18.github.io`.
2. Click **Add file → Upload files**, then drag in everything inside this folder (the six `.html` files and the `assets` folder). Commit.
3. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, then **main** and **/ (root)**. Save.
4. After a minute or two, the site is live at **https://sawan18.github.io**. That's the URL to submit.

To update the site later, upload the changed files again. Pages redeploys automatically.
