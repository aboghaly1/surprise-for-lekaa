# A Little Surprise for Lekaa

A responsive, five-chapter New Year gift experience built with HTML, CSS and vanilla JavaScript. The rose illustrations, gift and envelope are drawn in SVG and CSS.

## Launch

Open `index.html` in a modern browser, or serve the folder locally from a terminal:

```sh
python -m http.server 8000
```

Visit [http://localhost:8000](http://localhost:8000). No build step is required.

## Experience

Discover the gift, tap it to open, read the New Year greeting, open the secret letter, and continue to the final garden. The final button restarts the experience. Sound starts only when the visitor enables it. Keyboard focus, reduced motion, responsive layouts and right-to-left Arabic text are supported.

## Audio

The included soundtrack is an original 36.9-second soft piano arrangement with warm room reflections. It loops when sound is enabled. Sound never starts automatically.

To replace it, put your own licensed audio file such as `your-track.mp3` in `assets/audio/` and edit `config.js`:

```js
window.LEKAA_AUDIO_URL = "assets/audio/your-track.mp3";
```

The original arrangement can be regenerated with `python tools/generate_music.py`. No additional Python packages are required.

## Files

- `index.html` — semantic scene markup, text and reusable SVG rose artwork
- `style.css` — visual design, responsive layouts and CSS effects
- `script.js` — scene navigation, animation, particles and sound controls
- `config.js` — soundtrack path
- `assets/audio/rose-piano.wav` — original piano soundtrack
- `assets/images/` — reserved for optional additional artwork

GSAP and Google Fonts are loaded from CDNs when available. The experience uses native browser animations and system fonts if those services are unavailable. The external font and GSAP requests require an internet connection.

## Manual checks

1. Open the welcome screen and select Discover Your Surprise.
2. Tap the gift and confirm the lid, petals and bouquet lead to the greeting.
3. Continue, open the envelope, and check the Arabic letter reads right to left.
4. Continue to the garden and check the footer reads “Designed by Ahmed Ghaly”.
5. Restart and repeat the flow. Toggle sound on and off.
6. Resize to a narrow phone width and confirm the text and controls remain readable. Longer letters may scroll vertically on small screens.
7. Enable reduced motion in your device settings and repeat the flow.

The browser preview available during development could not reach the local server and blocked direct file navigation. Visual rendering and device-specific behavior should be checked in your browser.

## Automated checks

With Node.js installed, run `node tests/test-flow.cjs` from the project folder. These tests exercise the navigation and controls with a simulated DOM in reduced-motion, native-animation and GSAP modes. They do not replace visual browser testing.
