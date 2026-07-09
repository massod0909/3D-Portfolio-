# [Your Name] — Portfolio

A fast, lightweight, single-page portfolio site. Plain HTML/CSS/JS, no build step,
no framework, no dependencies except Three.js (loaded from a CDN) for the hero animation.

## Files

- `index.html` — all page content and structure
- `style.css` — all styling (design tokens are at the top of the file)
- `script.js` — nav behavior, scroll reveals, and the 3D hero scene

## 1. Replace the placeholder content

Every placeholder is wrapped in square brackets, e.g. `[Your Name]`,
`[your.email@example.com]`, `[live-link]`. Open `index.html` and:

- Search for `[` to find every spot that needs your real info
- Replace the 4 project cards under `<!-- ================= WORK ================= -->`
  with your real projects (title, description, tags, links). Delete extra cards if you
  have fewer than 4, or copy a `<article class="work-card">...</article>` block for more
- Update the `<title>` and `<meta name="description">` tags at the top of the file
- Swap the résumé link and social links in the About and Contact sections

## 2. Preview it locally

No build tools needed — just serve the folder. From this directory, run one of:

```bash
# Python
python3 -m http.server 8000

# Node
npx serve .
```

Then open `http://localhost:8000` in your browser.
(Opening `index.html` directly by double-clicking also works, but a local server
avoids occasional browser restrictions on local files.)

## 3. Deploy for free

### Netlify (drag and drop)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag this whole folder into the browser window
3. Done — you'll get a live URL instantly. Add a custom domain later from the site settings if you want.

### GitHub Pages
1. Create a new GitHub repository and push these files to it
2. In the repo, go to **Settings → Pages**
3. Under "Build and deployment," set **Source** to `Deploy from a branch`,
   branch `main`, folder `/ (root)`
4. Save — your site will be live at `https://<your-username>.github.io/<repo-name>/`

## Customizing the design

- Colors, fonts, and spacing tokens are all defined as CSS custom properties
  at the top of `style.css` under `:root`. Change a value there and it updates
  everywhere it's used.
- The 3D hero shapes (colors, rotation speed, size) are configured near the top
  of the `initHeroScene()` function in `script.js`.

## Performance notes

- Three.js is loaded from a CDN and only used in the hero section
- The 3D scene pauses rendering when scrolled out of view, and skips animation
  entirely if the visitor has "reduce motion" enabled in their OS settings
- No web fonts beyond the three used (Space Grotesk, Inter, JetBrains Mono),
  loaded with `display=swap` so text never blocks on font load
