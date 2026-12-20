# Building a Mind

Five static pages for private lab review. Nothing here deploys the site. The preview includes unpublished science and must stay local.

## Run locally

Use Node.js 22+ and FFmpeg with libx264 and libwebp. Run commands in this directory. No npm install is needed for the website.

```sh
node preview.mjs
```

Open [the local preview](http://127.0.0.1:49627/). Stop it with Control-C. Set PORT to change the port. The server binds to the loopback interface and supports byte-range requests for the films.

The build reads the external package at `~/Downloads/Building_a_Mind_Codex_Handoff`. Set BAM_HANDOFF to its absolute path if it moves. Keep it outside Git. For content edits, point BAM_HANDOFF at a separate private working copy so the approved originals remain intact.

Run `node build.mjs` after edits and refresh the browser. Output goes to `building-a-mind-review` inside the system temporary directory. The build prints the path. The server reads that folder directly. The OS can clear it at any time. It is a reusable review folder and can contain previously generated files, so never distribute it. Use a fresh output folder and a new allowlist of cleared files for any future release.

## Editing

- Shared routes, metadata, header, footer and directories live in build.mjs. Page content is in src/home.html, src/ddt.html and src/research.html. Shared styles and behavior live in src/site.css and src/site.js.
- Edit the external data/team_source.json roster. The directors have email addresses. The seven portraits come from the [current lab directory](https://www.buildingamind.com/team). Store approved portraits in src/team as lowercase hyphenated WebP files such as justin-wood.webp. Check the 4:5 framing on phone and desktop.
- Edit the external data/publications.json array. Retain the original citation, links and pdf_url for each entry, with a parenthesized year. Leave pdf_url empty if no PDF exists. Publication groups sort by year and preserve record order within each year. Research references use {{paper:lowercase title}}. The build checks that each matches exactly one record with a PDF.
- The unpublished spatial findings are read from the approved external research prototype for this preview only. Before release, obtain author approval or remove the ant gallery image, study import, unpublished paragraphs and two figures. Retain the navigation question and introductory spatial paragraph.
- media.mjs stages only referenced media plus licensed fonts. Replace the external assets/home/biological-cuddling-source.mp4 and the complete agents.mp4, along with chicks.webp and agents.webp, to change both hero and Research playback. Verify full durations, aspect ratios, color, poster framing and silent playback. Update the encoder settings for new source formats.
- The three full-resolution simulation captures on Digital Twins are locally encoded WebPs in src/simulations. Virtual rearing and artificial experience use the two captures from slide 73 of the 2025 ICDL presentation (image12 and image144). The overhead view uses the embedded poster from slide 17 of the 2026 Digital Twins presentation (image109). Keep the full frames available through the image links and keep the source decks outside Git.
- Edit src/graph.svg once for both schematic plots. The reciprocal system diagram is semantic HTML in src/home.html. Preserve the distinction between schematic and measured trajectories. Empirical figures link to their original full-size images.
- For the next homepage review, keep the scientific question on the tonal text band until an image is approved. The comment inside the perspective section marks the future full-width grid just above the research link. Place biological human infant, chick and fish images across the top and their respective artificial counterparts below. Stack complete pairs on phones. Confirm provenance and captions for all six.

## Browser tests

With the server running and Chrome installed, run `node qa.cjs` with Playwright available in Node's module path. For a separate test installation outside the repository, use the following commands.

```sh
npm install --prefix "$TMPDIR/bam-test-tools" playwright
NODE_PATH="$TMPDIR/bam-test-tools/node_modules" node qa.cjs
```

Full-page screenshots go to building-a-mind-screenshots in the temporary directory, or set BAM_SHOTS to a private location outside Git. Update the roster and citation count assertions only after approving changes to the snapshot.
