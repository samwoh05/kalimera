# Kaliméra planner website

Live at https://samwoh05.github.io/kalimera/

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## Open it in VS Code
1. File > Open Folder, and choose this folder.
2. Accept the prompt to install the recommended extension, Live Server.
3. Right-click `index.html` and choose "Open with Live Server". The page reloads each time you save.

You can also double-click `index.html`. Your plan is stored per address, so stick to one way of opening it.

## Where to edit
| To change | Edit |
| --- | --- |
| Preset looks, wallpaper patterns, lettering | `js/look.js` |
| Accents and voice choice | `js/voice.js` |
| Tips and their categories | `js/tips.js` |
| What typed or spoken sentences do | `js/say.js` |
| Saved data, repeats, `.ics` import | `js/planner.js` |
| Page layouts, including Settings | `js/views.js` |
| Pop-ups, workout and breathing timers | `js/dialogs.js` |
| Welcome back pop-up, and how long away counts as a return | `js/welcome.js` |
| Workout moves and medals | `js/workouts-medals.js` |
| Button actions and start-up | `js/app.js` |
| Google sign-in and sync between devices | `js/sync.js`, set up with `SYNC-SETUP.md` |
| Spacing, sizes and shapes | `css/styles.css` |
| Missing-page screen | `404.html` |
| Site map for people and for search engines | `sitemap.html`, `sitemap.xml` |
| Link preview | the `og:` lines in `index.html` and `assets/share.jpg` |

If the site moves to another address, replace `samwoh05.github.io/kalimera` in `index.html`, `sitemap.html` and `sitemap.xml`, and `/kalimera/` in `404.html`.

## Put it online
GitHub Pages serves the `main` branch, so each push to `main` updates the live site within a few minutes.

Font: Figtree (SIL Open Font License). Icons: Lucide (ISC License).
