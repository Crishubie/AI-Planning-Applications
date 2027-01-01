# AI Planning Applications

| App | Open it | What it does |
| --- | --- | --- |
| [VRAG Parallel Parking Planner](vrag-parking-planner/) | [Live app](https://crishubie.github.io/AI-Planning-Applications/) | Cockpit dashboard that walks a simulated car through a nine-state parallel parking plan |
| [ARDAFW AI Inductive Learner Business Process ROI Optimization Applications](inductive-learner/) | On request | Finds patterns that come before an outcome and tests them on unseen data. Supports ROI decisions. Client guide and sample data |

**The planner is a scripted simulation.** Its sensor readings, confidence figures and agent messages are fixed values. No real sensors, AI models or vehicle are connected.

The planner is now maintained privately by ARDAFW AI, so its source code is no longer published here.

## How to use the planner

1. Open the [live app](https://crishubie.github.io/AI-Planning-Applications/). There is nothing to install.
2. Click **Run Autonomous Park** to watch the whole manoeuvre, or **Step State** to move one state at a time.
3. Click any state in the planning tree to jump to it and read its rule and agent messages.
4. Click **Inject Pedestrian** to trigger the safety veto, and **Clear Pedestrian** to lift it.
5. Click **Reset** to start again.
