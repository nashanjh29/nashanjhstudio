# Nashanjh Studio

Naveen Kumar Paswan’s design portfolio. Open `index.html` after extracting the complete folder. No build, login or package installation is needed to run the site.

## GitHub Pages

GitHub Pages publishes [nashanjhstudio.in](https://nashanjhstudio.in/) from the root of the `main` branch in `nashanjh29/nashanjhstudio`. Keep the root `CNAME` file set to `nashanjhstudio.in`, leave `.nojekyll` empty and use relative asset paths. The `www` alias points to `nashanjh29.github.io`. Routine portfolio updates need no DNS changes.

## Editing

- `index.html` contains the six entries under `#gallery`, their case studies, the design journey, current PhD research and résumé.
- `portfolio.css` contains the shared styles and font data. `projects.css` styles AURA and FurniHub.
- `portfolio.js` contains the interactive knot, accessibility settings, controls and project interactions.
- `bloom/`, `medikram/`, `aura/`, `furnihub/`, `traffic-os/` and `securetouch/` hold the public project artwork, films and case studies. Keep personal working files outside the public directory.

To publish an update from ChatGPT, attach any new material and ask for the edits to be pushed to `main` in this repository. Each push triggers GitHub Pages. Check the latest [deployment](https://github.com/nashanjh29/nashanjhstudio/actions) and then open the affected page on the custom domain to verify it.

## Project walkthroughs

The same player moves between Selected Work and the case study, so the film keeps its place. It starts muted when the cover first comes into view and loops unless paused. With reduced motion enabled, use the play button to start it.

For AURA, keep the version 1.1 walkthrough, poster, original 36-page PDF and screen captures in `aura/`. The intro and seven chapters share one player. Update `data-cue` times, timeline marks, duration and asset version strings together when replacing the film. When changing the video, also update its duration, chapter markers and links in `index.html`.

To replace the FurniHub film, update `furnihub/walkthrough.mp4` and its poster `furnihub/walkthrough.jpg`. For a different duration, update the seek range and time label in the FurniHub entry in `index.html`.

The Traffic OS and SecureTouch+ chapters in `index.html` pair video cues with the corresponding screens and prototype links. Keep the time codes in playback order. The two films use 16∶9 frames. `studies.css` and `studies.js` provide the layout, screen selectors and kiosk rotation. The 3D viewer reads the two unlit meshes in the supplied GLB. Preview over HTTP to enable model loading. When opened directly from disk, the original kiosk render and GLB download remain available.

## Review

Check all six cover films, PDF downloads, MediKram roles and the chapter links in AURA, Traffic OS and SecureTouch+. Rotate the kiosk. Selecting walnut in FurniHub should change the quote from ₹90,270 to ₹93,270. Test a phone width as well as desktop. The simulations do not send messages or process payments.
