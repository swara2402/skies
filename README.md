# Somewhere Under the Same Stars

A cinematic, horizontal night-drive experience built with React, TypeScript, Framer Motion and Vite. It is designed as a quiet, editable journey through memories, reflections, music and an optional closing letter.

## Features

- Continuous night-drive scene with keyboard, trackpad and touch navigation.\n- A separate walkable mountain sanctuary after the final overlook, with telescope, lakeside and ridge discoveries.\n- Animated constellations, shooting stars, a drifting moon and moonlit lake highlights.
- Animated stars, road markings, passing lights, mountain/coastal/highway scenery, exterior camera cutaways and a timed rain/wiper passage.
- Responsive journey panels with reduced-motion support.
- Local editor for the opening, timeline, constellations, gallery, reflections, possibilities, playlist, voice notes and closing letter.
- Optional photo/video uploads and local audio playback. Nothing autoplays.
- Local drafts, JSON export and restore (including uploaded media).
- Browser-local text storage and IndexedDB media storage.
- No analytics, tracking, sign-in service or application backend.

## Requirements

- Node.js 20 or newer
- npm (the version bundled with Node.js is sufficient)

## Run locally

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm ci
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Deploy as a static site

Use any static hosting provider that supports Vite:

- Build command: `npm ci && npm run build`
- Publish/output directory: `dist`
- Node.js: 20 or newer

No environment variables or server process are required.

## Using the editor

1. Open the settings icon in the top-right corner.
2. Edit the opening, drive atmosphere and journey sections.
3. Add photos/videos or audio if desired; playback is always user-controlled.
4. Save a draft before major changes.
5. Export a JSON backup before changing browser/device or clearing site data.
6. Use Restore JSON to bring a backup into another browser.

## Before sharing a personalised version

The editor is intentionally local-first. Personalise the journey in your own browser, then keep a JSON backup. **Those edits and uploaded photos do not automatically appear for someone opening the public GitHub Pages link.** To show your personalised version to another person, the content and media must be included in the deployed site or connected to a shared backend. Do not assume that a local editor save has published your changes.

## Important privacy and storage notes

- Journey text and drafts are stored in the current browser's local storage.
- Uploaded media is stored in that browser's IndexedDB.
- Data does **not** sync between visitors, browsers or devices.
- The editor is not password-protected. Anyone who can open the site can open the editor, but edits are saved only in that visitor's own browser.
- A static deployment does not provide accounts, shared editing, cloud backups or message delivery.
- Exported JSON backups can contain personal text and uploaded media. Keep them private.
- Clearing browser/site data can erase the local journey. Keep a backup.

## Accessibility

The app supports keyboard navigation, visible focus indicators and the operating system's reduced-motion preference. Audio is never played automatically.

## CI

GitHub Actions runs `npm ci` and `npm run build` for pull requests into `main` and pushes to the configured branches.
