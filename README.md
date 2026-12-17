# Colin Haluska portfolio

Static site for [colinhaluska.com](https://colinhaluska.com/). It presents finance and FP&A work, a résumé, and a separate web-services page. GitHub Pages serves the repository root. `CNAME` stays `colinhaluska.com`.

## Site map

- `/` home
- `/services/` client offerings and pricing
- `/projects/close-acceleration/` Close Acceleration Pack V2
- `/projects/vaccine-dashboard/` vaccine industry case

## Preview

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173/` and `http://127.0.0.1:4173/services/`.

## Checks

```bash
npm run check
npm run test:e2e
```

`npm run check` confirms required files, JavaScript syntax, internal links, metadata, and contact field bindings. It also runs a fixture self-test for a broken anchor, a missing image, and a mismatched error id. Playwright uses one Chromium worker against the loopback server. Tests do not submit a live message.

## Content updates

- Résumé: replace `assets/Colin_Haluska_Resume.pdf` and keep the download filename.
- Projects: add a card in `index.html`, then update filter counts in `tests/baseline.spec.js` and `sitemap.xml` if you add a page.
- Services carousel copy lives in `services/projects-data.js`. Pricing stays in `services/index.html`.
- Case numbers live in the two project pages. Reconcile the close bridge in cents before changing a figure.
- Images below the fold use `loading="lazy"`. Keep the first project image eager. Do not point the homepage at `assets/temple-data-bg.png`.

## Contact

No form provider is configured. The page offers email, copy, and LinkedIn. **Open email app** builds a draft only after the fields validate. The visitor still sends the message. A future HTTPS endpoint would be Colin’s account, stored only as a public form action, and must not be invented in this repo.

## Deploy

Push to `main` updates GitHub Pages. To roll back, revert the commit and push that revert. Do not force-push `main`.

## Private

Do not publish client documents, wire instructions, unpublished employer metrics, or planning notes. The SFG checker stays labeled as an internal project.
