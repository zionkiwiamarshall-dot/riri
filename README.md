# riri

Our story as one long walk down a froyo road. Scroll, or press "Play our story". Tap any scene to play with it.

## Change the words
All captions are in `index.html`, one `<section>` per scene, in order. The yellow button labels are the `say:` lines near the bottom of `scenes.js`.

## Change the art
- `people.js` draws the two characters (skin, hair and clothes colours are at the top in `HER` and `HIM`)
- `scenes.js` has the nine scenes, their colours and what each tap does
- `main.js` handles scrolling, light, sky and music

No build step. Run it with `python3 -m http.server`.
Fonts: Bagel Fat One and Gabarito (SIL OFL). The tune is original and played live by the page.
