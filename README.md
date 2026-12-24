# TimberFox

A 3D chicken-catching game for the browser, remade from the original 2008 3D GameStudio game.

**Play it:** https://kim0pe.github.io/TimberFox/ (phone or computer)

## Run it on your computer

There is no build step. Run `npx serve` in this folder and open the address it prints. Opening `index.html` directly from disk does not work, because the game loads its files over http.

## Publishing changes

GitHub Pages serves the root folder of the `main` branch. Anything merged into `main` goes live at the link above, usually within a few minutes.

## What is where

- `game.js`: all rules, ported from the original .wdl scripts. Units are the original ones; 1 tick = 1/16 s.
- `modern.js`, `modern-ui.js`, `modern.css`: the Modern look (3D scene, menus, in-game display). It draws from the same game state, so all looks share every rule. The choice is saved per browser.
- `anime.js`, `anime.css`: the Anime look. It is a style for the Modern scene: ink outlines, flat shading, painted faces, Japanese scenery and manga sound words. It is only built when a player picks it.
- `radar.js`: the rival's face, edge arrow and distance on the radar, used by all looks.
- `style.css`, `ui/`, `audio/`: the Classic look, with the original panels and sounds converted to png, jpg and mp3.
- `assets/models-data.json`, `assets/models.json`: fox, chicken, crate, tree, orb and terrain converted from the original .mdl and .hmp files.
- `tools/`: the Python scripts that did that conversion, kept for reference. They read the files in `original/`, and their paths need changing first.
- `lib/`: three.js r188 (MIT licence).
- `fonts/`: Lilita One, Nunito and Reggae One (cut down to the letters the game uses) (SIL Open Font License).
- `original/`: the 2008 game's own files: .wdl scripts, models, level, artwork and sounds. The web game does not use this folder. The 3D GameStudio engine (`acknex.dll` and its launcher `home18.exe`) and Microsoft's `d3dx9_30.dll` are left out because they belong to other companies, so the game does not start from this folder alone.
