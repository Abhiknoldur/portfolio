# Abhishek Baranwal: portfolio

[![Deploy to GitHub Pages](https://github.com/Abhiknoldur/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Abhiknoldur/portfolio/actions/workflows/deploy.yml)

A one-page DevOps portfolio with a live impact dashboard, a clickable CI/CD pipeline, architecture diagrams and a terminal you can ask questions.

![The portfolio's first screen](public/og.png)

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run build` checks the types and writes the finished site to `dist`. `npm run preview` serves that folder.

## Change the content

All text, numbers, links and certifications are in [`src/data/portfolio.ts`](src/data/portfolio.ts).

| To change | Edit |
| --- | --- |
| The status label at the top | `profile.status` (leave it empty to hide it) |
| Dashboard numbers | `kpis` |
| Projects and their diagrams | `projects` |
| Jobs | `experience` |
| Certifications | `certifications`, with images in `public/certs` |
| Background sound | `music.file`, with the MP3 in `public` |
| Colours | The three themes at the top of `src/index.css` |

The page title and description for search engines are in `index.html`.

### Update the resume

`public/resume.pdf` is printed from the same content. After an edit, run `npm run dev`, open `http://localhost:5173/?resume` and save it as a PDF over `public/resume.pdf`.

## Publish on GitHub Pages

1. Create a public repository called `portfolio` and push this folder to its `main` branch.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open **Actions** and run **Deploy to GitHub Pages**. Later pushes to `main` deploy by themselves.

If you choose another repository name, change it in the badge links above and in `.env`. The workflow finds the site address by itself.

## How it is organised

```text
src/
  data/         all content, and a saved copy of the GitHub data
  sections/     one file per part of the page
  components/   shared pieces: cards, charts, navigation, 3D scene
  hooks/        settings, sound, count-up, GitHub data
  lib/agent.ts  the search behind the terminal
```

- **Calm mode** turns all motion off. It starts on for visitors whose system asks for reduced motion.
- **GitHub data** is loaded live. If GitHub limits the requests, the page shows the saved copy and its date.
- **The page agent** searches the page content in the browser. It isn't a language model and sends nothing.
- **Sound** is off until a visitor turns it on. The built-in track is generated in the browser.
