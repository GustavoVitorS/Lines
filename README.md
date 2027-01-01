# Lines

[Live demo](https://gustavovitors.github.io/Lines/) · [Source code](https://github.com/GustavoVitorS/Lines) · [Project gallery](https://github.com/GustavoVitorS/Animations-made-with-javascript)

Twist three linked lavender rings by dragging. Tap to change the weave and vary how tightly the strands wind.

[![Lines in a desktop browser](docs/current.jpg)](https://gustavovitors.github.io/Lines/)

## V2 — Interaction

The original three-ring construction now combines a projected twist with cross-links between adjacent rings. Each tap changes the offset between connected samples.

| Control | Result |
| --- | --- |
| **Torção** | Twists per ring |
| Pause button | Pause or resume playback |
| Chevron or **H** | Hide or show the controls |
| **Space** | Pause or resume when the canvas has focus |

The scene starts as soon as the page loads. Use the arrow keys with the slider selected for fine adjustments. The controls are in Brazilian Portuguese.

## Mobile view

<img src="docs/mobile.jpg" width="260" alt="Lines in a portrait viewport">

## Previous version

![Earlier Lines rendering](docs/previous.jpg)

## Run locally

Open `index.html` directly, or start a local server with Python 3.

```bash
git clone https://github.com/GustavoVitorS/Lines.git
cd Lines
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit [localhost:8765](http://localhost:8765/).

## Implementation

- `index.html` contains the canvas and playback controls.
- `style.css` adapts the interface to the viewport and mobile safe areas.
- `script.js` draws the scene with Canvas 2D and handles pointer input and playback.
- `docs/` contains captures of the previous version and the current desktop and mobile views.

Built with HTML, CSS and vanilla JavaScript by [Gustavo Vitor](https://github.com/GustavoVitorS). No build step or external runtime libraries are required.
