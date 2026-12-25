# Nashanjh Studio

Naveen Kumar Paswan’s design portfolio. Open `index.html` after extracting the complete folder. No build, login or package installation is needed to run the site.

## GitHub Pages

The intended repository is `nashanjh29/nashanjhstudio`. Use Settings → Pages → Deploy from a branch → `main` → `/ (root)`. Keep the empty `.nojekyll` file and the relative paths. With Pages enabled, GitHub publishes every push to `main`. The project address is https://nashanjh29.github.io/nashanjhstudio/ once deployment succeeds.

## Editing

- `index.html` contains the four entries under `#gallery`, their case studies, the design journey, current PhD research and résumé.
- `portfolio.css` contains the shared styles and font data. `projects.css` styles AURA and FurniHub.
- `portfolio.js` contains the interactive knot, accessibility settings, controls and project interactions.
- `bloom/`, `medikram/`, `aura/` and `furnihub/` hold the public project artwork, films and case studies. Keep personal working files outside the public directory.

To update the portfolio through ChatGPT, specify the repository, attach the new material and ask for the changes to be published. The live page updates when the changes reach the publishing branch. Review the deployment in the repository’s Actions tab.

## AURA and FurniHub walkthroughs

The same player moves between Selected Work and the case study, so the film keeps its place. It starts muted when the cover first comes into view and loops unless paused. With reduced motion enabled, use the play button to start it.

For AURA, keep the walkthrough, poster, original 30-page PDF and screen captures in `aura/`. The eight chapter buttons seek to the times on their matching `data-cue` attributes. When changing the video, also update its duration, chapter markers and links in `index.html`.

To replace the FurniHub film, update `furnihub/walkthrough.mp4` and its poster `furnihub/walkthrough.jpg`. For a different duration, update the seek range and time label in the FurniHub entry in `index.html`.

## Review

Check that all four covers play, each MediKram chapter opens, the AURA chapter links jump to their matching scenes and its PDF downloads and FurniHub’s quote changes from ₹90,270 to ₹93,270 when walnut is selected. Test a phone width as well as desktop. The simulations do not send messages or process payments.
