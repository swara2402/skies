# Somewhere Under the Same Stars

A private, cinematic night-drive experience built with React, TypeScript and Vite.

## Creative direction

The journey is primarily experienced from the passenger seat, looking through a softly illuminated windshield. At two reflective points, the camera briefly cuts to a third-person exterior view of the car travelling beneath the same night sky, then returns to the interior without interrupting the continuous horizontal journey.

## Features

- One continuous horizontal night drive with keyboard, trackpad and touch navigation.
- Animated windshield scene, road markings, passing lights, stars and changing scenery.
- Occasional exterior cinematic cutaways.
- Editable memories, constellations, gallery, playlist, voice notes and final letter.
- Opt-in audio only; nothing autoplays.
- Private local editor, JSON export/import, local text storage and IndexedDB media storage.
- No analytics or tracking. No response backend is configured by default.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

Personal media and journey content stay in the visitor's browser unless a separate communication backend is deliberately configured.
