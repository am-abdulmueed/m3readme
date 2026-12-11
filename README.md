# M3Readme

Generator of GitHub profile READMEs in the Material 3 Expressive style. The profile is set up on the site and installed into the profile repository. A GitHub Action then refreshes the stats every hour.

<p align="center">
  <a href="https://am-abdulmueed.me/m3readme/"><b>Open the generator</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/am-abdulmueed">Live example</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/am-abdulmueed/M3Readme">GitHub repository</a>
</p>

<p align="center"><a href="https://github.com/am-abdulmueed/M3Readme/stargazers"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/star-badge-dark.svg"><img src="docs/star-badge-light.svg" width="640" alt="Star M3Readme on GitHub"></picture></a></p>

<div align="center">

<a href="https://github.com/am-abdulmueed"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/hero-dark.svg"><img src="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/hero-light.svg" width="100%" alt="Profile header"></picture></a>

<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/stats-dark.svg"><img src="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/stats-light.svg" width="100%" alt="GitHub activity"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/streak-dark.svg"><img src="https://raw.githubusercontent.com/am-abdulmueed/am-abdulmueed/main/assets/streak-light.svg" width="100%" alt="Streak"></picture>

<sub>Live cards from <a href="https://github.com/am-abdulmueed">github.com/am-abdulmueed</a>, refreshed hourly by the Action. The look follows the GitHub light or dark theme.</sub>

</div>

## Features

- Blocks: header, socials, about, tech stack, project cards, activity, streak, divider, link buttons, support.
- Live preview with editing by click, drag to reorder, hiding blocks.
- Material 3 color palette built from one color, a custom color or an image. Seven palette styles, light and dark themes.
- Eight Material 3 shapes for the avatar, project cards and social icons.
- Typing animation for the subtitle and animations in every card. Animations can be turned off.
- Icon search across Material Symbols and Simple Icons.
- Adding a social or button opens a searchable platform picker with ready-made links: email, website, phone, GitHub, YouTube, Instagram, Telegram, Discord, TikTok, and more. Recently used platforms are shown first, and a bare `@handle` is turned into the full profile link.
- Templates, a shareable link to a setup and a "make one like this" page for any profile built with the generator.
- English and Russian interface.
- Installable app with offline support: a web manifest, an app icon and a service worker cache the app shell, a banner shows when the connection drops, and a notice offers a refresh when a new version ships.
- SEO ready: Open Graph and Twitter cards with a social preview image, JSON-LD structured data, a canonical URL, `robots.txt` and `sitemap.xml`.
- Keyboard and screen-reader friendly: a skip link, focus trapping in dialogs and labelled controls.

## Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/editor.jpg" alt="Editor with the header settings open"></td>
  </tr>
  <tr>
    <td colspan="2" align="center">Editor: live preview, editing by click, drag to reorder</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/style.jpg" alt="Style settings"></td>
    <td width="50%"><img src="docs/projects.jpg" alt="Project cards"></td>
  </tr>
  <tr>
    <td align="center">Templates, main color and palette styles</td>
    <td align="center">Project cards from pinned or chosen repositories</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/activity.jpg" alt="Activity and streak"></td>
    <td width="50%"><img src="docs/setup.jpg" alt="Profile setup"></td>
  </tr>
  <tr>
    <td align="center">Activity, streak and link buttons</td>
    <td align="center">Install to GitHub or download an archive</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/remix.jpg" alt="Make one like this page"></td>
  </tr>
  <tr>
    <td colspan="2" align="center">The "Designed by M3Readme" link under a profile opens a page with its setup</td>
  </tr>
</table>

## Usage

1. Open the [generator](https://am-abdulmueed.me/m3readme/) and enter a GitHub username.
2. Set up the blocks and press **Download**.
3. **Install to GitHub** signs in with a GitHub code, creates the profile repository and uploads the files. The upload includes `index.html` and a GitHub Pages workflow, which publishes the website automatically at `https://USERNAME.github.io/` after the first push.

The **Download archive** also includes `index.html` and the Pages workflow. Extract the ZIP into the root of a repository named exactly like your GitHub username and push it to `main` (or `master`). If needed, set **Settings → Pages → Source → GitHub Actions**.


Manual setup: **Download archive** gives a ZIP for a public repository named exactly like the username. All files from it are uploaded to that repository, including the `.github` and `.profile` folders.

Signing in uses the GitHub device flow with the `public_repo` and `workflow` scopes. The token stays in the browser tab and is used only for this upload. The sign-in proxy is open source, see [`proxy/`](proxy). If the repository already has a README, the generator asks before replacing it.

The first workflow run replaces the preview data with exact stats and pinned repositories. Then the profile updates every hour and commits only when the data changes, plus once a day for the calendar.

To change the profile later, edit `profile.json` in the repository or set it up again on the site and upload the new `profile.json`.

## Built with M3Readme

- [am-abdulmueed](https://github.com/am-abdulmueed)
- [Beta-AE](https://github.com/BetaAE)

Profiles built with the generator can be added to this list with a pull request.

## Action

The archive contains this workflow:

```yaml
name: M3Readme

on:
  schedule:
    - cron: "17 * * * *"
  workflow_dispatch:
  push:
    paths:
      - profile.json
      - .profile/icons.json

permissions:
  contents: write

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: am-abdulmueed/M3Readme@main
        with:
          token: ${{ secrets.PROFILE_TOKEN || github.token }}
```

| Input | Default | Description |
| --- | --- | --- |
| `token` | `github.token` | Token for the GitHub API |
| `commit-message` | `Updated profile` | Message of update commits |

With the default token the language chart counts public repositories only. Private repositories are counted with a personal access token saved as the `PROFILE_TOKEN` secret.

## Privacy

The generator site counts visits with [GoatCounter](https://www.goatcounter.com/) on `am-abdulmueed.me` only. No cookies are used and no personal data is stored.

## Development

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run build` builds the site into `dist` and the Action renderer into `action/render.mjs`.

The `proxy` folder contains the sign-in proxy deployed on Vercel. It forwards two device flow requests to GitHub and stores nothing.

## Credits

<p align="center">
  <a href="https://github.com/am-abdulmueed"><img src="https://avatars.githubusercontent.com/u/218471065?v=4" width="96" height="96" alt="Abdul Mueed"></a>
  <br>
  <b>Designed by Abdul Mueed</b>
  <br><br>
  <a href="https://github.com/am-abdulmueed/M3Readme"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/star-badge-dark.svg"><img src="docs/star-badge-light.svg" width="420" alt="Star M3Readme on GitHub"></picture></a>
</p>

## License

The code is under the [MIT License](LICENSE).

- Google Sans Flex and Roboto Flex: SIL Open Font License, see `fonts/`.
- Material Symbols: Apache License 2.0.
- Simple Icons: CC0 1.0. Brand icons belong to their owners.

## Website features

Turn on **Website** in the editor (globe icon) and the profile repository also gets a real website, rebuilt every hour by the same workflow.

- **Designs:** Material, Minimal, Terminal, Classic (the README mirrored). Eight colour themes in Style.
- **Pages:** Home, About, Projects, Blog, Resume, Contact, 404, plus `sitemap.xml` and `robots.txt`.
- **Advanced SEO:** custom title, description, keywords; Open Graph + Twitter cards; JSON-LD (`Person`, `WebSite`, `ProfilePage`); canonical; robots meta; per-page descriptions; sitemap with `lastmod` / `changefreq` / `priority`.
- **Custom domain:** writes `CNAME`. Point a CNAME DNS record at `your-name.github.io`, then enable HTTPS in the Pages settings.
- **Custom HTML and CSS:** your own block on the home page and your own styles. This code runs as written, so paste only code you trust. It is dropped from shared links and remixes.
- **Blog:** dev.to username or any RSS/Atom feed (Medium works). Posts are fetched by the workflow.
- **Contact form:** posts to a form service you choose (Formspree, Web3Forms, Getform) over https, plus an email link.
- **Analytics:** GoatCounter, Plausible, Umami or Google Analytics, with a link to the provider dashboard.
- **Resume:** `resume.html` with experience and education, print styles and a Print / Save as PDF button.
- **Website languages:** English, Russian, Urdu, Hindi, Arabic, Spanish, French, German, Turkish, Indonesian, Portuguese, with right to left layout. README images keep the editor languages because they use an embedded font.

Profiles installed before this release keep their one page site until Website is turned on.
