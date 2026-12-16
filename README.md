# AI Planning Applications

| App | Open it | What it does |
| --- | --- | --- |
| [VRAG Parallel Parking Planner](vrag-parking-planner/) | [Live app](https://crishubie.github.io/AI-Planning-Applications/) | Cockpit dashboard that walks a simulated car through a nine-state parallel parking plan |

**The planner is a scripted simulation.** Its sensor readings, confidence figures and agent messages are fixed values. No real sensors, AI models or vehicle are connected.

## How to use the planner

1. Open the [live app](https://crishubie.github.io/AI-Planning-Applications/). There is nothing to install.
2. Click **Run Autonomous Park** to watch the whole manoeuvre, or **Step State** to move one state at a time.
3. Click any state in the planning tree to jump to it and read its rule and agent messages.
4. Click **Inject Pedestrian** to trigger the safety veto, and **Clear Pedestrian** to lift it.
5. Click **Reset** to start again.

## Change it

With Node 20.19 or newer:

```sh
git clone https://github.com/Crishubie/AI-Planning-Applications.git
cd AI-Planning-Applications/vrag-parking-planner
npm install
npm run dev
```

Run `npm test` before you push. Each push to `main` is tested and, if it passes, published to the live app. The [planner's README](vrag-parking-planner/README.md) says which file holds what.
