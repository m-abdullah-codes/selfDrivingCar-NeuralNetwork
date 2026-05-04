# Self-driving car (neural networks)

Browser simulation where a fleet of neural-network-controlled cars learns to weave through preset traffic on a multi-lane road. There are **no frameworks or build steps or libraries** — plain HTML/CSS/JavaScript and canvas.

## Features

- **Population training**: Many AI cars run in parallel; the camera follows the one that has progressed farthest (“best car”).
- **Mutation**: On reload, if a saved brain exists in storage, each car inherits it with randomized mutation so behavior can improve over generations.
- **Persistence**: Save the current best weights to browser storage or delete saved progress.
- **Live network view**: The best car’s network is drawn on the side canvas during the run.

## How to run

Open `index.html` in a modern browser (double-click locally, or serve the folder with any static HTTP server).

> Using a simple static server avoids edge cases some browsers impose on local files. Example: `npx serve .` from this directory.

## In the UI

| Control | Effect |
|--------|--------|
| **Save** | Stores the best car’s brain in `localStorage` (`bestBrain`). |
| **Del** | Removes `bestBrain` and `bestEverCarsCrossed` from storage. |

The simulation tracks generations, cars alive, cars passed / crossed, session and all-time bests, and may reload the page to start a new generation when progress stalls (see `shouldRefresh()` in `script.js`).

## Project layout

| File | Role |
|------|------|
| `index.html` | Page shell and script order |
| `script.js` | Main loop, traffic layout, generations, stats, save/discard |
| `car.js` | Vehicle physics, collision, NN outputs → controls (`AI`, `DUMMY`) |
| `network.js` | Feed-forward neural network and mutation |
| `sensor.js` | Raycasts feeding the net |
| `road.js` | Lanes and road rendering |
| `controls.js` | Keyboard (`KEYS`) or scripted (`DUMMY`) input |
| `visualizer.js` | Draws the network topology |
| `dummyCars.js` | Procedural helpers to build dummy traffic (optional; traffic in `script.js` is mostly hand-placed) |
| `utils.js` | Shared math/helpers |
| `style.css` | Layout |
| `car.svg`, `damaged.svg` | Car sprites |

AI brain shape is wired in `car.js` (sensor ray count → hidden layer → four outputs for forward / left / right / reverse).