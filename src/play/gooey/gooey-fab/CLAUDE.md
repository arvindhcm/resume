# gooey-fab — project context

A web recreation of a Dribbble-style micro-interaction: a bottom tab bar with a centre "+" button.
Tapping it makes a liquid "goo" blob stretch out of the button and split into three action bubbles
(video call, new event, go live); tapping again merges them back. Styled as Apple-like frosted glass,
with light and dark themes.

This file was written as a hand-off from a claude.ai chat where the project was built.

## Files

- `gooey-fab.js` — the product. A dependency-free Web Component `<gooey-fab>` (shadow DOM). This is what goes on real sites.
- `index.html` — demo page. Phone mockup (generic modern phone frame, NOT an Apple replica) with the component
  running inside the screen, plus an "Add it to your site" panel with copyable code snippets.
  The component source is **inlined** in a `<script id="gooey-fab-src">` so the file works standalone
  (opening it without gooey-fab.js next to it used to show nothing). The code panel reads that script's
  text for the "All-in-one" snippet, so it always matches. **If you edit gooey-fab.js, re-inline it into index.html.**

## How the component works

- One SVG, viewBox `340 340 925 520`. Button centre C = (802, 670). Bubble targets relative to C:
  (-290,-185), (0,-245), (290,-185).
- **Goo effect:** all droplet circles (core, 3 bubbles, 3 "neck" circles, 1 droplet) sit in one `<g>` with an SVG filter:
  `feGaussianBlur(18)` → `feColorMatrix` alpha `30 -12` (threshold) = merged shape. The shape is then painted as glass:
  outer shadow (cut out of the shape), translucent body, bottom edge tint, rim (erode + out), top highlight (offset + out).
- **Necks:** a circle halfway between button and each bubble, radius `max(0, 40 - dist*0.16)`. Without them the bubbles
  snapped off instantly with no stretch.
- **Backdrop blur:** SVG can't blur what's behind it, so a `.frost` layer of HTML divs with `backdrop-filter` sits under the SVG:
  round discs that follow each droplet every frame, plus one for the bar clipped with `clip-path: path()` (recomputed on resize
  via ResizeObserver). Known limitation: thin goo strands mid-split aren't blurred (only visible in slow-mo).
- **Animation:** single progress value `p` 0→1 driven by requestAnimationFrame. Open ≈1.0 s, close ≈0.85 s, divided by `speed`.
  Bubbles staggered 0 / 0.1 / 0.2, span 0.72, motion `easeOutBack(l^1.7)` (slow stretch, then spring overshoot),
  side bubbles bend on a curve. Core drains (radius 68→0), dark/white ring fades in, "+" rotates 135° into "×".
  Trailing droplet behind the right bubble. Closing runs `p` back to 0.
- `prefers-reduced-motion` → quick 0.18 s transition.

## Public API

- Events: `gooey-action` {id,label}, `gooey-tab` {id}, `gooey-toggle` {open}
- Methods/props: `open()`, `close()`, `toggle()`, `isOpen`, `actions` (exactly 3 {id,label,icon}), `tabs` (exactly 2), `activeTab`
- Icons are SVG markup drawn around 0,0 in a ~56px box.
- Attributes: `speed`, `no-tabs`, `no-bar`, `theme="light|dark|auto"` (light default; auto follows system)
- CSS vars: `--gooey-glass(-opacity)`, `--gooey-blur`, `--gooey-saturate` (1.15), `--gooey-rim(-opacity)`,
  `--gooey-highlight(-opacity)`, `--gooey-edge-tint(-opacity)`, `--gooey-shadow(-opacity)`, `--gooey-bar(-opacity)`,
  `--gooey-ring`, `--gooey-ring-stroke`, `--gooey-icon`, `--gooey-tab-active`, `--gooey-tab-inactive`, `--gooey-focus`
- Size knob: `const BUBBLE_R = 72;` (was 60; user asked for bigger bubbles). Icons and hit areas scale with it.
- Accessible: keyboard Tab/Enter/Space, Esc closes, focus returns to the main button, aria-expanded/labels.

## Demo page (index.html) state

- Phone screen background: user's desert dunes photo (Unsplash, Wolfgang Hasselmann), cropped to portrait,
  **pre-blurred in Python (Gaussian 14) and embedded as a ~7 KB base64 JPEG**.
- Light theme only. Screen colours use Apple system colours via tokens on `.screen`
  (systemGroupedBackground #f2f2f7, label, secondaryLabel, iOS segmented control style).
- Inside the phone: status bar and a **Speed** segmented control (1× / ½× / ¼×) in the top-right corner,
  just below the status bar. No header text (the "date / Today" heading was removed). That's the only control.
- A glass toast pill shows the tapped action. Code panel has tabs: Quick start / All-in-one / Customize, with a copy button
  (clipboard API with execCommand fallback) and a tiny regex syntax highlighter.

## User preferences learned in the chat

- Wants controls **inside the phone**, not on the page.
- Light theme, Apple-like look, glass droplets. The user asked to **remove the dark-theme toggle** from the demo
  (the component still supports `theme="dark"`, but the demo doesn't expose it). Only the speed toggle, top-right.
- Removed: purple/pink theme, calendar list cards, the settings card / Appearance toggle, sand/stucco textures (replaced by the blurred desert photo).
- Glass must look neutral over warm photos (that's why saturate was lowered from 1.8 to 1.15 and light glass opacity raised to .5).
- Always verify visually (the chat used Playwright screenshots at ¼× speed) before shipping changes.

## Background / origin

- Original reference was a GIF of a purple UI with a pink FAB. Also discussed: Figma can only approximate this
  (Smart Animate can't morph/split shapes); Rive can do it with vertex-animated blob paths + a state machine
  (Boolean input `isOpen`, listeners, Rive Events). Neither was built; the web component is the deliverable.
