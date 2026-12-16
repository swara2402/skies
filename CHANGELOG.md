# Changes

## Cinematic hybrid drive

- Added two progress-based exterior cutaway moments to complement the passenger-seat windshield view.
- Built the exterior scene from CSS layers: moon, distant hills, perspective road, moving car silhouette, wheels and lights.
- Added reduced-motion handling and a compact mobile layout for the exterior scene.
- Kept the existing continuous journey, editor, local storage, media handling and user-controlled audio intact.

## Reliability and accessibility

- Added a GitHub Actions check for dependency installation, TypeScript validation and the production Vite build.
- Improved screen-reader semantics for the interactive night-drive region.
- Increased the usable height of journey panels on mobile devices.
- Added per-file media upload limits and validation for supported media types.
- Hardened JSON restore with URL/MIME checks, duplicate-ID checks, required-media checks and a backup-size limit.
- Clarified that edits are stored only in the current browser and that the editor is not password-protected.
- Expanded setup, usage, privacy and static deployment documentation.
