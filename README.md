# Bury Everything

[Play on GitHub Pages](https://berend.github.io/bury-everything/)

<img src="screenshot.png" width="420" alt="Bury Everything level 5 with an orange block beside the pit, four evidence pieces and touch controls">

Roll each piece into the hole and leave a level surface. Use **WASD** or the arrow keys to roll, **Q/E** to spin, **Z** to undo and **R** to restart. The on-screen buttons work on touchscreens. Progress is saved in this browser.

Run `python3 -m http.server 8000` and open `http://localhost:8000`. No build step or runtime dependencies. Run the puzzle tests with `node --test engine.test.js` (Node 24).

`engine.js` defines each level as a list of hole cells and an ordered list of pieces in their starting positions. Coordinates are `[x, y, z]`, with +x pointing forward (W), +y right (D) and +z up. Ground is at z=0 and the pit is one cell deep.

The bundled Jersey 10 and Space Grotesk fonts are distributed under their respective SIL Open Font Licenses.
