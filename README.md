# Building a Mind

**In Finder, open the website folder and double-click `index.html`.** Use the links on the page to visit the rest of the site. If your Mac opens an editor, right-click the file and choose Open With → Google Chrome or Safari.

The website runs directly from this folder. No installation, Terminal commands, build step or separate handoff folder are required. Keep the entire folder together when copying it to another computer. The site works offline. Links to papers, GitHub and other websites require internet access.

## Editing the site

Open the relevant file in a text editor, save your changes and refresh the browser.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Developmental Digital Twins | `digital-twins/index.html` |
| Research | `research/index.html` |
| Team | `team/index.html` |
| Publications | `publications/index.html` |

- Shared styling lives in `src/site.css`. Menu, video and search behavior lives in `src/site.js`. Each page contains its own header and footer so navigation works even with JavaScript disabled.
- Edit team names and roles in the Team page. Replace photos in `src/team/` using the existing names, or update the image paths. The current portraits come from the [lab directory](https://www.buildingamind.com/team).
- Add each publication as a list item under its year. Use one link around the citation for an available PDF. For a new year, add the section and a matching option in the year selector. Check related links on Research and Digital Twins.
- Images, posters and silent videos live in `src/media/`. Home and Research share the full chicks and agents clips. Keep the font licenses with the fonts in `src/fonts/`.
- The linked Digital Twins captures in `src/simulations/` come from the 2025 ICDL presentation, slide 73, and the 2026 Digital Twins presentation, slide 17. The overhead image has three smaller display versions and a full-size view. The illustrative NETT graph appears inline on Home and Digital Twins. Edit both copies together.

## Review and publishing

This is a review version. Keep original slides, source archives, private review copies and unpublished study material outside this folder. The spatial cognition section retains the research question. The unpublished ant findings and figures remain in the separate private review copy.

Before public release, review media permissions, paper links, legacy routes and the noindex setting with the lab. For static hosting, the five HTML files and the entire `src/` directory form the website. No server-side application is required.

## Optional developer checks

The optional `preview.mjs` and `qa.cjs` utilities are separate from the website. With Node.js and Playwright available and Chrome installed, `node qa.cjs` tests navigation and media directly from disk. Screenshots go to the system temporary directory by default. To check HTTP behavior, run `node preview.mjs` and set BAM_BASE to the printed address with a trailing slash when running the tests.
