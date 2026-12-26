# Working on AI Handbook

- This is a static, plain JavaScript site for GitHub Pages. Use the Node standard library for the generator. The public directory is `docs/` and all internal URLs are relative.
- Edit lessons in `content/lessons/`, sources in `content/sources.json` and tools in `content/tools.json`. Keep lesson IDs, tool IDs and source keys stable.
- Check the linked publisher documentation for new claims about agent behavior, plugin installation or compatibility. Keep examples synthetic and suitable for public reading.
- Maintain styles and browser code in `docs/assets/style.css` and `docs/assets/site.js`. Make layout changes in `scripts/ui.mjs` or `scripts/build.mjs`.
- Run `npm run build` and `npm test` after edits. Use `npm run dev` to preview. Check impacted links, search, small screens and both color themes. Report any checks you could not run.
- The Daybook exercise has two intentionally failing challenge tests. Preserve the faulty starter and the separate answer key.
