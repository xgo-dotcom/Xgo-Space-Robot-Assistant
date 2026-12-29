# Xgo Space Robot Assistant

**Version:** v1000.0  
**Price:** A$20/month  
**Mode:** Offline / local only — open `index.html` in a browser. No network, accounts, tracking or external files.

A phone-first, dark-terminal **simulation and planning** tool for a free-flying station robot. Plan a mission, preview it, and export it as JSON.

## What it does

- **Animated hero + 3D rail** — stylised free-flying robot in a station corridor, 3D pop-out icon buttons; hero and station map support pinch, wheel, +/− button zoom, drag pan and reset. Reduced-motion shows a static hero.
- **Station modules map/grid** — 5 × 5 simulated grid with Dock, Lab, Solar Array, Comms, Habitat, Cargo, Airlock and Observatory. Tap a module to select it.
- **Tasks** — queue inspect, deliver and photo tasks with a title, on-site minutes and priority. Reorder, mark done, reopen or delete tasks; sort by priority.
- **Path planner** — Manhattan grid path from Dock through each task and back to Dock, with every path step listed. Step the robot cell by cell or run the simulation to the end.
- **Battery simulation** — starting battery, simulated draw for flight and each task type, remaining charge and low-reserve warnings. Recharge in the simulation.
- **Schedule** — mission start time, per-task travel + work times, return leg and finish time.
- **Export JSON** — generate, copy or download the full simulated mission plan (tasks, legs, path steps, battery estimate, schedule).
- **Left scrolling icon rail** — Home, Map, Tasks, Path, Battery, Plan, Export and Help, designed phone-first.

## Honest limits

Simulation/planning only. This app does **not** control a real robot, connect to a spacecraft, or receive real telemetry. Positions, battery figures and times are simple simulated estimates, not flight-certified values. Nothing leaves your device unless you copy or download the exported JSON yourself.

## Run the tests

```sh
node test.js
```

The test suite checks the pure planning logic (paths, battery, schedule, validation, export), the required files, offline/no-external-resource rules, and that every button in the page is wired to a handler.

## Licence

All Rights Reserved — Joel Garland / Xgo. See `LICENSE`. Contributing is ask-first, pull-request only, and moelzy merges. See `CONTRIBUTING.md`.


## Style + picture guide
- Big transparent 3D realistic icon (`icon.webp`, AI-generated illustration) behind the title writing, spacey 3D icon buttons, smaller clearer font.
- Labelled SVG picture diagram in Guide/Help: Pick module → Queue tasks → Plan route → Watch battery.

**Live demo:** https://mrj101-dotcom.github.io/Xgo-Space-Robot-Assistant/  
**Repo:** https://github.com/mrj101-dotcom/Xgo-Space-Robot-Assistant

## 👑 Subscribe — A$20/month (Stripe or PayPal, subscription only)

- **Subscribe with Stripe — A$20/month:** live now — [subscribe safely on Stripe](https://buy.stripe.com/7sY14nbvdgUp8IebJM33W00) (pay only on Stripe checkout).
- **Subscribe with PayPal — A$20/month:** checkout being set up by the owner (not live yet, no payment taken here).
- Subscription only — no one-off purchase. Software package + app included; cancel any time with Stripe (or PayPal once live).
- Pay only on Stripe or PayPal checkout — never by bank transfer, gift card or code. No card details are entered in this app.
- PayPal subscription checkout is still being set up by the owner; the Stripe link above is the live checkout. Owner bank/tax setup stays inside Stripe/PayPal only — never in chat or this repo.

