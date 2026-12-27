# Device Class Finder

Answer a few plain questions and see which risk class (A, B, C or D) a medical device likely falls in under India's Medical Devices Rules, 2017.

## Use it

- Web: https://falakpat3l.github.io/device-class/
- Android: download the APK from [Releases](https://github.com/falakpat3l/device-class/releases) (test build).

## What it does

- Covers medical devices and lab tests (in vitro diagnostics), with ready-made examples on the first screen.
- One page, no sign-up, nothing sent anywhere.
- Works offline: the Android app always, the website after your first visit.
- "What the classes mean" on the first question explains classes A to D in one line each.
- Shows the likely class, the reason, who licenses it (made in India or imported) with the form numbers, and every answer you gave.
- When two rules fit a powered device (where it goes and what it does), the stricter one counts, as the rules say.
- "Copy link" gives a link that opens the same result. The answers sit after the # in the link, so they are never sent to any server.
- "Copy result" copies all of that as plain text, ready to paste into a note or email.
- "Print or save as PDF" (website only) prints a clean one-page summary with the date.
- Back (on the page, in the browser, or the phone's Back gesture) goes to the previous question.

## How it is built

- All questions and answers live in one list (`steps`) in `docs/app.js`, so a rule is easy to read or change. Styles are in `docs/style.css`.
- The Android app (`app/`) shows the same `docs/` page from inside the APK, with no internet permission.
- `docs/sw.js` keeps a copy of the page, fonts and icons for offline use on the website (it is not used in the app). The page, `app.js` and `style.css` are always fetched fresh when online. If you change a font or icon, raise `VERSION` in `sw.js`.
- Build the APK from the Actions tab ("Build APK"), or push a tag like `v0.1.0-alpha`.

## Check the rules

`node --test tests/*.mjs` walks every path and checks known cases against the First Schedule. It also runs on every push. If you change a question, add a case there, and raise `VERSION` in `docs/app.js` so old links are not misread.

## Security

- The page only loads its own files: a Content-Security-Policy blocks outside scripts, styles, frames and forms. There is no inline code.
- The offline copy saves only complete answers from this site, never error pages.
- The Android app has no internet permission, loads only its own files, and cannot read other files on the phone. Links open in your browser.

## Please note

Guidance only, not regulatory advice. The questions follow the First Schedule of the Medical Devices Rules, 2017: Part I for devices and Part II for lab tests, last reviewed in December 2026. The wording is simplified. Always check the official rules and CDSCO's published classification lists.

Made by [Falak Patel](https://falakpatel.com).
