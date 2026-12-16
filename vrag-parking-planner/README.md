# VRAG Parallel Parking Planner

An interactive cockpit dashboard that walks a simulated car through a nine-state parallel parking plan, from finding the space to a parked goal state. It shows the top-down scene, the planning tree and proof chain, the visual error metric, the shared blackboard and six agent cards.

**This is a scripted simulation.** Poses, sensor readings, confidence figures and agent messages come from `src/planning-states.js`. No camera, LIDAR, retrieval or AI model is connected, and it must not be used to control a vehicle.

## Run it

Needs Node 20.19 or newer.

```sh
npm install
npm run dev      # local development server
npm test         # path, error and goal checks
npm run build    # production build in dist/
```

## Put it on GitHub Pages

The workflow in `.github/workflows/deploy.yml` at the top of the repository tests and builds the app on every push to `main`. It deploys only while Pages is on:

1. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Open the **Actions** tab and run **Test and deploy to GitHub Pages**.

The app is then served at `https://<user>.github.io/<repo>/`. Pages on a private repository needs a paid GitHub plan.

## Where things are

| File | Holds |
| --- | --- |
| `src/planning-states.js` | The nine states: poses, errors, rules and agent messages |
| `src/scene.js` | Canvas drawing |
| `src/telemetry.js` | Panels, planning tree and message log |
| `src/main.js` | Buttons and autoplay |
| `test/planning.test.js` | Checks on the plan data |
