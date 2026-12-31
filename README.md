# SHOTOTA CREATIVE STUDIO

Greeting card maker for employees of THE SHOTOTA ELECTRONICS. Campaign: Happy New Year 2027.

Plain HTML, CSS and JavaScript. No backend, no build step, no external requests. Photos and names stay in the browser.

## Run it locally

Double-click `index.html`. Everything works, including downloads.

To test it the way GitHub Pages serves it, run this in the project folder and open <http://localhost:8000>:

```bash
python3 -m http.server 8000
```

## Put it on GitHub Pages

1. **Create a repository.** Sign in to GitHub, choose **+**, then **New repository**. Name it `shotota-creative-studio`. On a free account, set it to **Public**. Choose **Create repository**.
2. **Upload the project.** On the new repository page choose **uploading an existing file**. Drag in everything *inside* this folder, so `index.html` is at the top level of the repository. Choose **Commit changes**.
3. **Turn on Pages.** Open **Settings**, then **Pages**. Under **Source** choose **Deploy from a branch**.
4. **Choose the branch.** Select `main` and `/ (root)`, then **Save**.
5. **Open the site.** After a minute or two it is at `https://YOUR-USERNAME.github.io/shotota-creative-studio/`. The Pages screen shows the exact address.

If you upload in the browser and the hidden `.nojekyll` file is skipped, the site still works.

## Replace the company logo

The current logo is 195 × 195 pixels, made from the supplied JPG. A larger original will print sharper.

1. Save the new logo as a PNG, ideally 500 pixels or more, with a transparent background.
2. Replace `assets/logos/shotota-logo.png`, keeping the same file name.
3. If the logo is not round, set `logoIsRound: false` in `js/config.js`.
4. `js/logo-embedded.js` holds a copy that is used only when `index.html` is opened from disk. Update it with:

```bash
printf "Studio.BRAND.logoEmbedded = 'data:image/png;base64,%s';\n" "$(base64 < assets/logos/shotota-logo.png | tr -d '\n')" > js/logo-embedded.js
```

## Change the brand colors

- Cards: `BRAND` and `ACCENTS` in `js/config.js`
- Interface: the variables under `:root` in `style.css`

A few shades that belong to one template, such as its backgrounds, are in that template's file.

## Add a template

1. Copy a folder such as `assets/templates/template-03` to `assets/templates/template-07`.
2. In its `template.js`, change `id` (must be unique) and `label`.
3. Edit `layouts`. Each of the four sizes has its own positions in real pixels. `photo` is the circle: centre `x`, `y` and radius `r`.
4. Edit `layers`, the functions that draw each part. Shared drawing tools are in `js/draw.js`.
5. List the parts employees may switch off under `decor`, as `layerName: 'Label'`.
6. Add a `<script>` line for it in `index.html`. The order of these lines is the order in the studio, and the first is the default.

The renderer draws the photo itself. A template cannot let it out of its circle.

## Files

| Path | Purpose |
| --- | --- |
| `index.html`, `style.css` | Page and interface styling |
| `script.js` | Start-up, controls, photo dragging, dialogs |
| `js/config.js` | Brand, card sizes, frames, limits |
| `js/state.js` | Design state, undo, redo, reset |
| `js/photo.js` | Opening, reducing and positioning photos |
| `js/draw.js` | Canvas drawing tools, frames, company lockup |
| `js/renderer.js` | Builds a card from its layers, for preview and export alike |
| `js/export.js` | Validation, file names, PNG and JPG download |
| `assets/templates/` | One folder per card design |
| `tests/qa.js` | Browser test of the whole app. Needs Node and Playwright; delete it freely |

## Third-party material

All files are included in the project; nothing loads from another site.

- Fonts: Inter, Manrope, Plus Jakarta Sans, Noto Sans Bengali, Kaushan Script (SIL Open Font License, texts in `assets/fonts`)
- Interface icons: Lucide (ISC license, text in `assets/icons`), placed directly in `index.html`

Fabric.js is not used. Moving one photo inside a circle needs only the browser's Canvas API.
