# The Great London Quest

Static GitHub Pages project, no backend or build step. Includes the V3 cinematic invitation, a separate Guardian briefing, a placeholder adventure page and a live sensor test.

## Publish
Open Settings → Pages → Deploy from a branch → main → /(root) → Save. Enable HTTPS if offered.

- /invite/: cinematic invitation and combined video/audio; future QR destination.
- /guardians/: standalone Guardian briefing.
- /quest/: placeholder for route, puzzles and inventory.
- /test/sensors/: live GPS, absolute heading, phone tilt, distance and bearing to a configurable target. No third-party APIs or coordinates transmitted. Test on a real Android and iPhone over HTTPS. Flat phone orientation is assumed; heading may use magnetic north and device sensors may be unavailable or inaccurate. GPS travel direction is diagnostic only. No background tracking. Stop sensors when finished.

Guardian page is public (not an access-control mechanism). The treasure hunt has not yet been configured. Do not publish private information or personal details. Verify the live invitation URL before final printing.

## Media files
Upload invite/london-quest-film.mp4 and invite/london-quest-score.mp3 separately if not present.
