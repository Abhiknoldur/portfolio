# Abhishek Baranwal: portfolio

[![Deploy to GitHub Pages](https://github.com/Abhiknoldur/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Abhiknoldur/portfolio/actions/workflows/deploy.yml)

A one-page DevOps portfolio set in space, in light and dark. It has an impact dashboard, a clickable CI/CD pipeline, projects with architecture diagrams, and a terminal you can ask questions.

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
| The status label at the top | `profile.status` (set it to `null` to hide it) |
| Dashboard numbers | `kpis` (the certification count follows the list by itself) |
| Projects, diagrams and screenshots | `projects` |
| Jobs | `experience` |
| Certifications | `certifications`, newest first, with images in `public/certs` |
| Entrance music | `music` |
| Colours | The themes at the top of `src/index.css` |

The page title and description for search engines are in `index.html`.

### Add a screenshot to a project

A project with a `shot` gets a wide card with a picture instead of diagrams.

1. Take the screenshot twice, in light and in dark, 1280 pixels wide.
2. Save each one as WebP at full size and at 640 pixels wide, in `public/shots`. For a project called `my-app`, the four files are `my-app-light-1280.webp`, `my-app-light-640.webp`, `my-app-dark-1280.webp` and `my-app-dark-640.webp`.
3. Add this to the project in `src/data/portfolio.ts`. The height is the height of the large picture, and `alt` says what the picture shows.

```ts
shot: { name: 'my-app', width: 1280, height: 752, alt: 'My app with its start page open.' },
```

### Update the resume

`public/resume.pdf` is printed from the same content. After an edit, run `npm run dev`, open `http://localhost:5173/?resume` and save it as a PDF over `public/resume.pdf`.

## Entrance music

The start screen has two buttons: **Enter with music** and **Enter without music**. It appears once per browser session, and never in calm mode.

- With music, [Spotify's own small player](https://developer.spotify.com/documentation/embeds) appears in a corner and plays the track in `music.spotify` once. Visitors who aren't signed in to Spotify hear its preview of about 30 seconds. For everyone else, the music stops after `music.seconds`. Then the player goes away.
- Nothing loads from Spotify before a visitor asks for music.
- If Spotify is blocked or can't start, an original piece from `src/lib/piece.ts` plays instead, with nothing on screen. Safari always takes this route, because it doesn't let the button start another site's player.
- The speaker button in the navigation stops the music and plays it again.

To use another track, open it on Spotify, copy its link, and put the part after `/track/` in `music.spotify`. Don't add recordings to this repository unless you have the rights to publish them.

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
  components/   shared pieces: cards, charts, navigation, start screen, planet
  hooks/        settings, music, count-up, GitHub data
  lib/sky.ts    the stars, shooting stars and rockets behind the page
  lib/agent.ts  the search behind the terminal
```

- **Light and dark:** the page starts light. The sun button switches to dark, and Settings has three colour themes. The browser remembers both.
- **Calm mode** turns all motion off. It starts on for visitors whose system asks for reduced motion.
- **The 3D planet** loads only on large screens, after the page is ready. Phones and calm mode get a drawing of the same scene.
- **GitHub data** is loaded live. If GitHub limits the requests, the page shows the saved copy and its date.
- **The page agent** searches the page content in the browser. It isn't a language model and sends nothing.
