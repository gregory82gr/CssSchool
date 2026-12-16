# Web School · HTML, CSS, JavaScript & TypeScript

A free course in clear, simple English that teaches HTML, CSS, JavaScript and TypeScript, with responsive design in every chapter.

- **Three levels**, from first web page to modern, accessible, type-safe apps.
- Every chapter has a build-along, a live playground with phone, tablet and desktop previews, three automatically checked exercises, a quiz and takeaways.
- Four projects, from a personal profile page to a ferry timetable app that works offline and is written in TypeScript.
- Extra pages: Responsive Lab, Glossary, Help and About.

## Run it

The whole course is `index.html`. Serve the folder over HTTP (the examples load images, media and JSON files), for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000/.

Progress is saved in the browser only. There is no account, no tracking and no build step.

## Third-party code

`vendor/` holds the TypeScript compiler (Apache 2.0, see `vendor/TYPESCRIPT-LICENSE.txt`), loaded only on TypeScript pages.

## Licence

MIT, see `LICENSE`.

## Install it as an app

Web School is a Progressive Web App. Open https://gregory82gr.github.io/CssSchool/ and install it:

- **Chrome or Edge** (computer, Android, ChromeOS): the install button at the top of the page, or the install icon in the address bar.
- **Safari on iPhone or iPad**: Share → Add to Home Screen.
- **Safari on a Mac**: File → Add to Dock.

Once opened, it works offline (`sw.js` saves the page, images, data and the TypeScript compiler). When files change, bump `VERSION` in `sw.js`.

## Author

Created by **Agathangelidis Grigorios**.
