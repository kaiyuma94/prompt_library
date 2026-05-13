# AI Prompt Library for University Teaching

A practical, bilingual (English / Dutch) library of AI prompts for university
teachers, across all disciplines. The goal is not to teach prompt engineering,
but to give busy teachers a quick way to answer the question:

> "How can I use AI to help me with this education task?"

Each prompt has a short description, clear placeholders to replace, and
practical guidance on how to use it. The site can be hosted as a static page on
any web server, including GitHub Pages or your institution's own infrastructure.

The prompts are written to work for any subject — humanities, sciences, social
sciences, engineering, law, business, health, and so on. One prompt — *Create a
clinical case* — is intentionally specific to clinical and health-related
disciplines; teachers in other fields can either skip it or adapt it.

## What is in this repository

```
.
├── index.html             # The single-page web app
├── styles.css             # Styling (clean, accessible, responsive, dark-mode-aware)
├── script.js              # Search, filter, language toggle, copy-to-clipboard, modal
├── prompts/               # The content: one JSON file per prompt
│   ├── index.json         # Manifest: list of prompts + category labels (en/nl)
│   ├── README.md          # Browsable index of all prompts (for GitHub)
│   ├── improve-mcq.json   # One prompt, bilingual (en/nl)
│   ├── clinical-case.json
│   └── ... (one file per prompt)
├── README.md              # This file
└── LICENSE                # MIT license
```

Each prompt is its own JSON file in `prompts/`. The website loads
`prompts/index.json` (the manifest) first to discover which prompts exist, then
fetches each individual file in parallel. This makes every prompt independently
shareable, version-controlled, and browsable on GitHub, while keeping the
website fully static.

## Run it locally

Because `index.html` loads the prompt files via `fetch`, you need to serve
the files over HTTP rather than opening `index.html` directly from the file
system.

Pick whichever option fits your setup:

**Python (built-in, no install required):**

```bash
cd Prompt_library
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

**Node.js:**

```bash
npx serve .
```

**VS Code:** install the "Live Server" extension and click *Go Live*.

Any small static-file server works.

## Publish it

### Option A — GitHub Pages (for demo or pilot)

1. Push this repository to GitHub.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Source: Deploy from a branch**.
4. Select the branch (typically `main`) and folder `/ (root)`.
5. Save. After a minute, GitHub will publish the site at
   `https://<your-username>.github.io/<repo-name>/`.

No build step is needed.

### Option B — Your university's web hosting

Because the site is fully static (HTML, CSS, JavaScript, and the `prompts/`
folder of JSON files), it can be served by any standard web server. Copy the
whole repository to your hosting environment and make sure the server is
configured to serve `index.html` as the default document and serve `.json`
files with the `application/json` content type (most servers do this by
default). No backend, database, or build pipeline is required.

If your hosting environment serves files behind a path prefix, the page works
without changes because all internal links are relative.

### Option C — Internal demos

You can also share a zipped copy of this repository. Recipients simply unzip
it and follow the "Run it locally" steps above.

## How the bilingual content is structured

Every prompt is a single JSON file in `prompts/`. The folder also contains a
manifest, `prompts/index.json`, that lists which prompts exist and provides
the bilingual category labels.

`prompts/index.json` looks like this:

```jsonc
{
  "categories": {
    "assessment": { "en": "Assessment", "nl": "Toetsing" },
    "feedback":   { "en": "Feedback",   "nl": "Feedback" },
    "...":        { "en": "...",        "nl": "..." }
  },
  "prompts": [
    {
      "id": "improve-mcq",
      "category": "assessment",
      "file": "improve-mcq.json",
      "title": { "en": "Improve an existing multiple-choice question",
                 "nl": "Verbeter een bestaande meerkeuzevraag" }
    }
  ]
}
```

Each `prompts/<id>.json` file contains one full prompt:

```jsonc
{
  "id": "improve-mcq",
  "category": "assessment",
  "title":       { "en": "...", "nl": "..." },
  "preview":     { "en": "...", "nl": "..." },
  "explanation": { "en": "This prompt helps you...", "nl": "Deze prompt helpt je..." },
  "fillIn":      { "en": "...", "nl": "..." },
  "prompt":      { "en": "...", "nl": "..." },
  "tips":        { "en": "...", "nl": "..." }
}
```

Every prompt has:

- **`title`** — short, descriptive title shown on the card.
- **`preview`** — one or two sentences shown on the card.
- **`explanation`** — full description that starts with *"This prompt helps you…"*
  in English and *"Deze prompt helpt je…"* in Dutch.
- **`fillIn`** — a short note that tells the teacher what they must provide
  before running the prompt.
- **`prompt`** — the full prompt text, with `[placeholders]` in square brackets.
- **`tips`** — optional tips or cautions, such as a reminder to verify factual
  content against your own course materials.

The interface text (buttons, headings, etc.) is translated in `script.js` in
the `UI` object near the top of the file. Edit those strings if you want to
fine-tune the English or Dutch interface labels.

GitHub renders both `prompts/README.md` and any individual `prompts/<id>.json`
with syntax highlighting, so colleagues can read or share a prompt directly
from the repository, without running the website.

## How to add a new prompt

1. Inside the `prompts/` folder, copy any existing `*.json` file as a template
   (for example, `prompts/improve-mcq.json`).
2. Rename the copy to a unique, lowercase, hyphen-separated identifier and
   keep the `.json` extension (for example, `prompts/peer-review-rubric.json`).
3. Edit the file:
   - Set `id` to match the filename (without `.json`).
   - Set `category` to one of: `assessment`, `feedback`, `materials`,
     `curriculum`, `learning`, `evaluation`.
   - Fill in `title`, `preview`, `explanation`, `fillIn`, `prompt`, and `tips`
     in both English (`en`) and Dutch (`nl`).
4. Open `prompts/index.json` and add a new entry to the `prompts` array with
   the new `id`, `category`, `file`, and bilingual `title`. Keep the array in
   the order you want prompts to appear on the page.
5. Save and reload the page. The new prompt appears automatically.

If you need a new category:

1. Add a key/value pair under `categories` in `prompts/index.json` with both
   an English (`en`) and Dutch (`nl`) label.
2. Use the new key in the `category` field of any prompt file.

The category filter buttons are generated automatically.

## How to edit an existing prompt

1. Open the relevant file in `prompts/`, for example
   `prompts/improve-mcq.json`.
2. Edit the text in both languages. Keep the placeholders in square brackets
   so teachers know exactly what they need to fill in.
3. Save and reload the page.
4. If you change the `title` of a prompt, also update its `title` in
   `prompts/index.json` so the manifest and the website stay in sync.

## Prompt design conventions

When you add or edit a prompt, please keep these conventions:

- Use **square brackets** for placeholders, e.g. `[course name]`,
  `[learner level]`, `[topic]`, `[paste your text here]`.
- Tell the AI **what role to take**, **what to do**, **what criteria to use**,
  and **what output format** to return.
- Avoid jargon that does not work in ordinary chatbots (for example, avoid
  *JSON*, *system prompt*, *agent*, *chain of thought*).
- Remind users to verify the output, especially for factual and assessment
  content.

## Responsible use

This library is meant to **support** teachers, not replace professional
judgement. Whenever you use a prompt from this library:

- Do not enter confidential, personal, sensitive, or copyrighted material
  unless this is allowed by your institution.
- Always verify factual, educational, and assessment-related outputs before
  using them with students.
- Be transparent with students and colleagues about your use of AI.
- Follow your local institutional policy on AI use, data protection, and
  academic integrity.

Teachers remain responsible for everything they share with students.

## License

MIT — see [LICENSE](LICENSE). You are free to use, adapt, and redistribute the
content, including for institutional use. Contributions and adaptations for
other disciplines are welcome.

## Acknowledgements

Inspired by the structure and usability of public AI prompt libraries in
higher education. All content in this repository is original and written for
university teaching across disciplines.
