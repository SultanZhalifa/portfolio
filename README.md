# Portfolio: Sultan Zhalifunnas Musyaffa

> Personal portfolio website built with React and Vite. Monochrome, fully responsive, no animation library.

**Live:** [sultanzhalifunnas.pages.dev](https://sultanzhalifunnas.pages.dev) &nbsp;|&nbsp; **CV:** [Download PDF](https://sultanzhalifunnas.pages.dev/Sultan_CV.pdf)

---

## Sections

- **Hero**: Introduction, stats, social links
- **Now**: Current status band
- **Projects**: Featured projects as cards with screenshots, the rest in a compact list; filters, search, and a case-study page per project
- **Aquarium**: 3D tank drawn in code (three.js, loaded only when opened); each kind of fish opens a project
- **Experience & Education**: Timeline layout with activities
- **Skills**: Grouped tags in two columns; a skill used in a project is a button that filters Projects to it
- **Certifications**: Grouped by issuer
- **Contact**: EmailJS form (with honeypot) + direct contact links; the Projects section ends with a short note on how many projects have public source

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | React 19 + Vite 8 |
| Animations | CSS (`.reveal` in `src/index.css`, driven by `components/Reveal.jsx`) |
| Icons | React Icons (Feather) |
| Email | EmailJS (`@emailjs/browser`) |
| Fonts | Inter · Space Grotesk · JetBrains Mono |
| Deploy | Cloudflare Pages (GitHub Actions) |

## Content

Almost everything on the page comes from `src/data.js`. The hero stats (project count, AI apps, certificates) are computed from it, so they stay in sync when you add a project.

Project fields worth knowing:
- `featured: true` shows the project as a card with its screenshot; the rest go in the list below.
- `ai: true` marks apps that call an AI model (hero stat and the AI & Vision filter).
- A project with a `caseStudy` gets its own page at `#/work/<slug>` (the slug is the title in lower case with dashes, e.g. `#/work/pestguard-ai`). It shows The Problem, then How It Works (`flow`) or What I Built (`approach`), then Decisions, Model Results (`metrics`), Results and Known Limits (`limits`), and skips any block the project doesn't have. Hash routes need no server rewrite rules.
- Share links use `/work/<slug>` (the **Copy link** button on a case study gives this form). On the Indonesian page the form is `/id/work/<slug>`. The build writes a real page for each one (see Prerendering), so LinkedIn, WhatsApp and Google show the project instead of the home page. The app moves `/work/<slug>` into `#/work/<slug>` on load.
- Preview images are `public/og/<slug>.jpg` (1200×630). They are not made during the build: after adding a case study or changing a title, subtitle or screenshot, run `npm run og-images` (uses the local Chrome; set `CHROME_PATH` if it isn't in the default macOS location) and commit the images. A case study without one falls back to `og-image.png`.
- The aquarium fish are shaped and coloured in `src/aquarium/fish.js`. After changing one, run `npm run fish-skins` (also uses the local Chrome) and commit `fish-skin.webp` and `fish-relief.webp`.
- Screenshots live in `public/previews/<github-repo-name>.webp` (1000×625). Use `image` for a custom path, or `screenshot: false` if there's no real screenshot yet. A featured card without one can show `highlight: { value, label }` instead.

The resume is `public/Sultan_CV.pdf` (English) and `public/Sultan_CV_ID.pdf` (Indonesian); replace the files to update the downloads. Both are linked from the Contact section, and the Hero button opens the one in the page's language.

## Indonesian page

The site has an Indonesian copy at `/id/`, with an **EN / ID** switch in the navbar that keeps the open section or case study. English in `src/data.js` is the source; `src/data.id.js` holds the Indonesian text and is laid over it (projects match by `id`, other lists by position). Case studies are translated in `src/data.id.cases.js`. Anything left out, such as certificate and tech names, stays in English. Month names and "Present" in `period` and `date` are translated by themselves. Interface text in components uses `t('English', 'Indonesia')` from `src/lib/lang.js`. When you change text in `data.js`, change it in `data.id.js` or `data.id.cases.js` too.

## Prerendering

`npm run build` also renders the home page and every case study to HTML, once per language (`src/entry-server.jsx` and `scripts/prerender.mjs`). Each page gets its own title, description, preview image and hreflang links, and is added to `sitemap.xml`, so search engines and slow phones see the content before the JavaScript loads. `main.jsx` then hydrates it. Code that runs while rendering must not touch `window` or `document`; keep that inside effects. A certificate can be `{ name, url }` instead of a plain name to link to its verification page.

## Contact form setup

The form only works if these are set as repository secrets in GitHub (Settings → Secrets and variables → Actions), because the site is built in GitHub Actions. The deploy workflow stops with an error if any of them is missing. Without them the form says it can't send and shows the email address instead.

```
VITE_EMAILJS_SERVICE_ID
VITE_EMAILJS_TEMPLATE_ID
VITE_EMAILJS_PUBLIC_KEY
```

## Run Locally

```bash
git clone https://github.com/SultanZhalifa/portfolio
cd portfolio
npm install
npm run dev
```

Open `http://localhost:5173`

## Deploy

Every pull request runs lint and build (`.github/workflows/check.yml`). Every push to `main` runs `.github/workflows/deploy.yml`: lint, build, then upload `dist/` to Cloudflare Pages (project `sultanzhalifunnas`). Besides the three EmailJS values above, it needs two more repository secrets:

```
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

`vercel.json` only redirects the old Vercel address to the Cloudflare one, so old links keep working.

---

## License

The code is under the [MIT license](LICENSE). The CV, photos, certificates and written content are mine and are not included.

Made by Sultan Zhalifunnas Musyaffa, [sultanzhalifunnasmusyaffa@gmail.com](mailto:sultanzhalifunnasmusyaffa@gmail.com)
