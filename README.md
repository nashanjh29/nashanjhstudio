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

## Adding the FurniHub film

Place the film at `furnihub/walkthrough.mp4` and set `const furniHubVideo='furnihub/walkthrough.mp4';` in `portfolio.js`. Keep the cover image as the poster. The case study and the gallery share playback with mute, inline playback, loop and native controls. For the separate offline HTML edition, regenerate the file with the new asset embedded.

## Review

Check that both existing video covers play, each MediKram chapter opens, the AURA scenario switch works and FurniHub’s quote changes from ₹90,270 to ₹93,270 when walnut is selected. Test a phone width as well as desktop. The simulations do not send messages or process payments.
