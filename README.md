# Mood AI Studio

A fun interactive webpage that responds to your mood with:

- ✅ AI-style text responses (typed out like a smart assistant)
- ✅ A glowing animated particle background (parallax on mouse movement)
- ✅ Sound effects per mood (with multiple variations)
- ✅ Voice narration (toggleable)
- ✅ Mood presets + custom mood input

## How to open
1. Open `index.html` in your browser (double-click or drag into a browser window).
2. Click a mood button, use a preset, or type a custom mood and hit **Analyze**.

## Customize
### Add sounds
Place audio files in `sounds/`:
- `happy-1.mp2`, `happy-2.mp2`, ...
- `sad-1.mp2`, `sad-2.mp2`, ...
- `angry-1.mp2`, `angry-2.mp2`, ...
- `tired-1.mp2`, `tired-2.mp2`, ...

If no audio is found, the app plays a short tone.

### Add background images
Place images in `background/`:
- `happy.jpg`
- `sad.jpg`
- `angry.jpg`
- `tired.jpg`
- `focus.jpg`
- `creative.jpg`
- `relaxed.jpg`
- `busy.jpg`

Images should be ~1920×1080 for best results.

## Run locally as a web server (optional)
If you want to run this as a local website instead of opening the file directly, you can use a simple HTTP server (if you have Python installed):

```bash
# Python 3
python -m http.server 8080
```

Then open: http://localhost:8080/
