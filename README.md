# AI Handbook

A practical JavaScript guide to building full-stack apps with **Antigravity and Claude Code**. It covers Vue 3, React, Next.js, Node and Prisma.

The ready-to-publish site lives in **`docs/`**. Each lesson and each reference is an HTML page, including its code examples, tables, copyable prompts and sources. All project assets are local. You can publish the supplied files without a build step.

## Explore the site

| Page | What’s there |
| --- | --- |
| [Overview](docs/index.html) | Six chapters and a reading shortcut that remembers your place |
| [Handbook](docs/handbook.html) | 42 lessons and two quick references |
| [Toolbox](docs/toolbox.html) | 120 GitHub projects across 12 categories, with filters, local bookmarks and Markdown export |
| [Prompts](docs/prompts.html) | 20 examples pulled directly from the lessons |
| [Labs](docs/labs.html) | A three-part debugging exercise and a downloadable practice kit |

For a first pass, read lessons 02, 04 and 09, then do 36–38. Press **⌘ K** or **Ctrl K** to search across sections. A lesson has a **Mark complete** control. Use the bookmark on a tool to add it to your shortlist. Exporting includes every saved tool, even if a filter currently hides some.

## Preview on your machine

Open `docs/index.html` in your browser to read immediately. For consistent clipboard and browser storage behavior across pages, use the local server with Node.js 22+ and npm. There are no external package dependencies.

~~~sh
npm run dev
~~~

Open [http://127.0.0.1:4174](http://127.0.0.1:4174). Stop with Control+C. If the port is occupied, run `PORT=4175 npm run dev` on macOS. The practice app uses its own port, 4173.

## Publish on GitHub Pages

1. Extract the repository and create a new empty GitHub repository. A public repository called `ai-handbook` works with GitHub Free. Leave the initial README, license and gitignore options unchecked to keep the remote empty.
2. Open Terminal inside the extracted folder containing this README and `package.json`. Replace `YOUR_USERNAME` and, if needed, the repository name below. Use GitHub Desktop instead if you prefer.
3. Push the **contents** of this directory, including the prebuilt `docs/` folder and hidden `docs/.nojekyll` file. Review what you stage before publishing.

~~~sh
git init -b main
git add .
git status --short
git commit -m "Publish the AI handbook and developer toolbox"
git remote add origin https://github.com/YOUR_USERNAME/ai-handbook.git
git push -u origin main
~~~

4. Open the repository’s **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Select **main** and **/docs**, then **Save**.
5. Follow the Pages deployment in the **Actions** tab. Once it succeeds, use **Visit site** under Pages. A project named `ai-handbook` normally opens at `https://YOUR_USERNAME.github.io/ai-handbook/`.

The site needs no custom domain, API key, account connection, workflow or environment file. The links work below a project path and at a domain root. Treat published Pages content as public and keep private data out of the repository.

GitHub documents [creating a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) and [publishing from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### If you see a 404

Check that the selected branch has `docs/index.html` directly inside `docs/`. A common mistake is committing the wrapper directory so the file ends up at `ai-handbook/docs/index.html` inside your repository. Check the Pages deployment log and open the exact URL from **Settings → Pages**.

## Update the content

Source files sit outside the public site so you can maintain the library without editing generated HTML. After changing a lesson, tool, source, chapter or template, run these commands from the repository root.

~~~sh
npm run build
npm test
npm run dev
~~~

Refresh the preview and check the affected pages. Commit both your sources and the rebuilt `docs/` directory. GitHub Pages publishes the files committed to `docs/`. It does not run the local Node generator.

| File | Edit here |
| --- | --- |
| `content/lessons/*.md` | One lesson per Markdown file. The name determines the permanent URL. |
| `content/chapters.json` | Chapter titles, short descriptions, icons and ordered lesson IDs |
| `content/sources.json` | Labels and URLs used by the lesson source lists |
| `content/tools.json` | Catalog categories, eight starter picks, integration labels and individual project details |
| `scripts/build.mjs` | HTML rendering, prompt titles, related tools and home page selections |
| `scripts/ui.mjs` | Shared HTML, navigation, title metadata and icons |
| `docs/assets/style.css` and `docs/assets/site.js` | Responsive styles and browser interactions. These are maintained directly. |
| `docs/assets/index-data.js` | Generated search index. Rebuild after content changes. |
| `docs/downloads/daybook-practice-kit.zip` | Local Node exercise, templates, example skills, optional plugins and answer key |

### Add a tool

Find the appropriate category in `content/tools.json` and append a new object to its `tools` array. Give it a new integer ID that you will keep stable, a unique GitHub URL, a title, a route from `legend`, a kind, a concrete use case in `what`, and a caveat or first step in `note`. Use `Both` when the project documents both assistants. Review the upstream source, owner and installation method before adding it. Rebuild and test. Use `toolbox.html#tool-121` to share tool 121, for example.

### Write a lesson

Copy an existing lesson, give it a new two-digit number such as `43`, and put the ID in the chosen chapter before the reference chapter. Keep existing IDs stable for incoming links and saved progress. Add any new sources to `content/sources.json` and use their keys in the lesson’s source comment. The renderer supports a deliberately small Markdown subset.

- Put a single `# Title` on line 1, `<!-- sources best commands -->` on line 3, and a one-paragraph introduction on line 5. Use one source line for each ordinary paragraph.
- Use `##` for section headings, double asterisks for emphasis and backticks for inline code. Use triple tilde fences with a language for code blocks. Pipe tables need outer pipes and one header separator row.
- Start a line with `> ` to create a prompt. The prompt library collects it automatically. Give it a descriptive preceding heading or an entry in `titleMap` in the generator.
- Write `> [!TIP] Short title` followed by `> The explanation` on the next line for a callout. Raw HTML is escaped.
- If you remove a lesson, remove its generated HTML file as well. The test catches stale pages. Keep related links and the editorial counts in this README up to date.

## Practice locally

On the Labs page, download the practice kit, extract it and open the `lab/` folder by itself. Use the kit’s own README for the commands. Four baseline tests pass and two challenge checks deliberately fail at the start. The lab runs locally on Node 22+ with synthetic records. GitHub Pages serves the download and lessons. It does not execute the Node server.

## Scope, privacy and credits

- The publication is a December 2026 snapshot of the Full-Stack AI Handbook and GitHub AI Toolbox. Menu names, permissions and project requirements can change. Lessons link to their source documentation. Tool names link directly to GitHub.
- Search and filtering run locally. Reading progress, the last lesson, the shortlist and the theme use browser storage where available. Clearing browser data can remove these preferences. The site includes no analytics or third-party font requests.
- The website works without JavaScript for reading and following links. Search, the theme switch, progress, copying and saved-tool controls require JavaScript.
- The site includes local DM Sans and DM Mono under their respective SIL Open Font Licenses. See [DM Sans](docs/assets/fonts/dm-sans-OFL.txt) and [DM Mono](docs/assets/fonts/dm-mono-OFL.txt). Linked projects retain their own terms.
- `npm test` checks the generated HTML, source references, local links, fragment IDs, search targets and catalog integrity. It does not contact GitHub or run third-party tools. Review changes at phone and desktop sizes before publishing.
