# 3D Christmas Tree

[简体中文](./README.md) · English

**[Try the live demo](https://tongyu233n.github.io/Christmas-Tree-3D/)** · Open the link in your browser. No Python installation or camera required.

Wave to spin the tree, open your palm to reveal a holiday wish, or raise both hands to make it rain presents. Three.js generates the four tiers of branches, 200 lights and 12 snowflake ornaments in the browser. MediaPipe tracks your hands locally.

**Try it without a camera** by pressing **1 → 2 → 3** within five seconds. A little snowman will wave back.

![The tree and its gesture controls in a snowy village](./preview.jpg)

## Run locally

From the repository root, start a static server with either command.

```sh
python -m http.server 8000 --bind 127.0.0.1
# Or use Node.js
npx --yes serve . -l tcp://127.0.0.1:8000
```

Open [the app](http://127.0.0.1:8000/) in a WebGL 2 browser. No build step, Blender, or external 3D assets are needed. The interface is in Simplified Chinese. Use HTTPS for camera access when hosting on another device, including a phone on the same Wi-Fi network.

## Controls

Click **开启摄像头** to enable the camera. Keep your wrist and fingertips in view and hold each pose for about half a second. The mirrored preview shows the hand landmarks. Click the preview to stop the camera. You can also use the five buttons at the bottom or the number keys.

| Key | Gesture | Effect |
| --- | --- | --- |
| 1 | Close your fist | Gather the stardust and dim the lights |
| 2 | Spread all five fingers | Scatter the stardust and reveal a random wish |
| 3 | Pinch your thumb and index finger | Zoom in on the selected or nearest ornament and reveal its secret |
| 4 | Move an open hand sideways | Rotate the tree in the direction of the wave |
| 5 | Open both hands | Preview all 12 surprises during a three-second shower of gifts |

Drag the tree or use the arrow keys to rotate it. Click a red snowflake ornament to read its wish. Open **惊喜图鉴** to choose a target or replay an unlocked scene. Press **Esc** to dismiss a panel or reset the view. Sound starts muted. The speaker button toggles sound, and playing a sound secret also unmutes it.

## All 12 combinations

Complete each sequence within five seconds of the first gesture. Holding a pose counts once. A wrong move gives the ornament a gentle shake, and you can try again immediately. Click a scene to interact with it. If a pinch completes a sequence, the scene takes priority over the pinch secret.

| # | Scene | Sequence | Keys | Pinch secret |
| --- | --- | --- | --- | --- |
| 01 | Waving snowman | Fist → Open → Pinch | 123 | Snowman ASCII art |
| 02 | Star fireworks | Open → Fist | 21 | Random holiday joke |
| 03 | Christmas present | Fist → Pinch | 13 | Christmas tune |
| 04 | Reindeer flight | Pinch → Open | 32 | Reindeer ASCII art |
| 05 | Hot cocoa | Open → Wave | 24 | Random holiday joke |
| 06 | Sleigh bells | Wave → Fist | 41 | Bells |
| 07 | Snowy cabin | Wave → Pinch | 43 | Cabin ASCII art |
| 08 | Northern lights | Pinch → Both | 35 | Random holiday joke |
| 09 | Gingerbread dance | Both → Fist | 51 | Bouncing gingerbread |
| 10 | Christmas train | Open → Both → Pinch | 253 | Tree ASCII art |
| 11 | Snow globe | Pinch → Wave → Both | 345 | Sparkling stars |
| 12 | Winter post office | Both → Open → Both | 525 | Random holiday joke |

## Dependencies and privacy

The initial page loads Three.js 0.171.0 and Great Vibes from UNPKG. Enabling the camera loads MediaPipe Tasks Vision 0.10.21 from jsDelivr or UNPKG and the Hand Landmarker model from Google Cloud Storage. An internet connection is required on first load. If tracking fails, check camera permissions, lighting, and whether another app is using the camera.

Video frames and landmarks stay in the browser. The app does not record video or request microphone access. Progress is saved in local storage for the current browser and site.

## Development and tests

[tree.js](./tree.js) generates the geometry. [scene.js](./scene.js) handles camera motion, particles, bloom and picking. [winter.js](./winter.js) paints the landscape. [gestures.js](./gestures.js) recognizes poses and matches timed sequences. [main.js](./main.js) connects the controls to the scenes in [surprises.js](./surprises.js).

Use Node.js 22.12 or later for testing. Only the browser tests need Playwright.

```sh
node --test tests/gestures.mjs
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/frames.mjs
# Keep the static server running on port 8000 for this test
node tests/browser.mjs
```

Windows defaults to Edge. Set PW_CHANNEL to chromium to use the installed Chromium build. Set TREE_URL to override the server URL. The frame test uses [MediaPipe test photos](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/testdata/vision/BUILD) and a [CC0 pinch photo by faceofwiki](https://commons.wikimedia.org/wiki/File:OK_Hand_Gesture_%28cropped%29.jpg). Set FRAME_FIXTURES to a directory containing the seven [documented images](./README.md#真实照片帧回放) to use local copies and enable simulated camera input in the browser test. Neither test opens a physical camera.
