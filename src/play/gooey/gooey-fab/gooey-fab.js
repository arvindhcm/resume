/*!
 * <gooey-fab> — a glass tab bar with a gooey floating action button.
 * No dependencies. Drop this file into your site and use <gooey-fab></gooey-fab>.
 *
 * Events (listen on the element):
 *   gooey-action  detail: { id, label }   — an action bubble was tapped
 *   gooey-tab     detail: { id }          — a side tab was tapped
 *   gooey-toggle  detail: { open }        — the menu opened or closed
 *
 * Methods / properties:
 *   el.open(), el.close(), el.toggle(), el.isOpen
 *   el.actions = [{ id, label, icon }]    — exactly 3; icon = SVG markup drawn around 0,0 (~56px box)
 *   el.tabs    = [{ id, label, icon }]    — exactly 2 (left, right)
 *   el.activeTab = 'calendar'             — which side tab is highlighted
 *
 * Attributes:
 *   speed="1"        — animation speed multiplier (0.25 = slow motion)
 *   no-tabs          — hide the side tabs (just the button + bar)
 *   no-bar           — hide the bar entirely (floating button only)
 *   theme="dark"     — dark glass. "light" (default) or "auto" (follows the system setting)
 *
 * Styling (CSS custom properties, set on gooey-fab or any parent):
 *   --gooey-glass, --gooey-glass-opacity     droplet body colour + opacity
 *   --gooey-blur, --gooey-saturate           blur + colour boost of the page behind the glass
 *   --gooey-rim, --gooey-rim-opacity         edge line
 *   --gooey-highlight, --gooey-highlight-opacity   top shine
 *   --gooey-edge-tint, --gooey-edge-tint-opacity   coloured tint along the bottom edge
 *   --gooey-shadow, --gooey-shadow-opacity   drop shadow
 *   --gooey-bar, --gooey-bar-opacity         bar colour + opacity
 *   --gooey-ring, --gooey-ring-stroke        button when open
 *   --gooey-icon                             icons on the glass
 *   --gooey-tab-active, --gooey-tab-inactive
 *   --gooey-focus                            keyboard focus ring colour
 */
(() => {
  const DEFAULT_ACTIONS = [
    { id: 'video', label: 'Video call',
      icon: '<rect x="-24" y="-16" width="34" height="32" rx="8"/><path d="M10 -5 L24 -13 V13 L10 5"/>' },
    { id: 'event', label: 'New event',
      icon: '<path d="M8 24 H-14 A10 10 0 0 1 -24 14 V-12 A10 10 0 0 1 -14 -22 H14 A10 10 0 0 1 24 -12 V4"/><path d="M-10 -28 V-16 M10 -28 V-16 M18 12 V30 M9 21 H27"/>' },
    { id: 'live', label: 'Go live',
      icon: '<circle r="5" fill="currentColor" stroke="none"/><path d="M-13 -13 A18 18 0 0 0 -13 13 M13 -13 A18 18 0 0 1 13 13 M-23 -23 A32 32 0 0 0 -23 23 M23 -23 A32 32 0 0 1 23 23"/>' },
  ];
  const DEFAULT_TABS = [
    { id: 'calendar', label: 'Calendar',
      icon: '<rect x="-28" y="-28" width="56" height="58" rx="12"/><path d="M-14 -36 V-22 M14 -36 V-22 M-12 -12 H12"/>' },
    { id: 'people', label: 'People',
      icon: '<circle cx="-10" cy="-18" r="11"/><path d="M-30 24 C-30 4 -20 -2 -10 -2 C0 -2 10 4 10 24"/><circle cx="16" cy="-8" r="7"/><path d="M22 6 C28 8 32 14 32 24"/>' },
  ];

  // Geometry (SVG user units). The visible box is VB.
  const VB = { x: 340, y: 340, w: 925, h: 520 };
  const C = { x: 802, y: 670 };
  const TARGETS = [{ x: -290, y: -185 }, { x: 0, y: -245 }, { x: 290, y: -185 }];
  const DELAYS = [0, 0.1, 0.2];
  const SPAN = 0.72;
  const BUBBLE_R = 72;
  const CORE_R = 68;
  const BAR_D = (P, R) =>
    `M${P(450, 645)} L${P(690, 645)} Q${P(712, 645)} ${P(715, 667)} A${R(88)} ${R(88)} 0 1 0 ${P(889, 667)} ` +
    `Q${P(892, 645)} ${P(914, 645)} L${P(1153, 645)} A${R(95)} ${R(95)} 0 0 1 ${P(1153, 835)} ` +
    `L${P(450, 835)} A${R(95)} ${R(95)} 0 0 1 ${P(450, 645)} Z`;

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const easeOutBack = (t) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let uid = 0;

  class GooeyFab extends HTMLElement {
    static get observedAttributes() { return ['speed', 'no-tabs', 'no-bar']; }

    constructor() {
      super();
      this._id = `gf${++uid}`;
      this._actions = DEFAULT_ACTIONS;
      this._tabs = DEFAULT_TABS;
      this._activeTab = DEFAULT_TABS[0].id;
      this._p = 0; this._target = 0; this._raf = null; this._last = null;
      this.attachShadow({ mode: 'open' });
      this._tick = this._tick.bind(this);
      this._onKey = (e) => { if (e.key === 'Escape' && this._target === 1) { this.close(); this._main.focus(); } };
      this._ro = new ResizeObserver(() => this._fitBarFrost());
    }

    get actions() { return this._actions; }
    set actions(v) { if (Array.isArray(v) && v.length === 3) { this._actions = v; this._render(); } else console.warn('<gooey-fab>: actions must be an array of exactly 3 items'); }
    get tabs() { return this._tabs; }
    set tabs(v) { if (Array.isArray(v) && v.length === 2) { this._tabs = v; this._render(); } else console.warn('<gooey-fab>: tabs must be an array of exactly 2 items'); }
    get activeTab() { return this._activeTab; }
    set activeTab(id) { this._activeTab = id; this._paintTabs(); }
    get isOpen() { return this._target === 1; }

    connectedCallback() {
      this._render(); document.addEventListener('keydown', this._onKey); this._ro.observe(this);
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 500));
      this._warmUpHandle = idle(() => this._warmUp(), { timeout: 2000 });
    }
    disconnectedCallback() {
      document.removeEventListener('keydown', this._onKey); this._ro.disconnect(); cancelAnimationFrame(this._raf); this._raf = null;
      (window.cancelIdleCallback || clearTimeout)(this._warmUpHandle);
    }
    attributeChangedCallback(name) { if (name !== 'speed' && this.shadowRoot.firstChild) this._render(); }

    open() { this._set(true); }
    close() { this._set(false); }
    toggle() { this._set(!this.isOpen); }

    _render() {
      const id = this._id;
      const showBar = !this.hasAttribute('no-bar');
      const showTabs = showBar && !this.hasAttribute('no-tabs');
      const tabX = [537, 1065];
      const ident = (x, y) => `${x} ${y}`;

      this.shadowRoot.innerHTML = `
<style>
  :host {
    --gooey-glass: #ffffff; --gooey-glass-opacity: .5;
    --gooey-blur: 14px; --gooey-saturate: 1.15;
    --gooey-rim: #ffffff; --gooey-rim-opacity: .95;
    --gooey-highlight: #ffffff; --gooey-highlight-opacity: .9;
    --gooey-edge-tint: #8fb0ff; --gooey-edge-tint-opacity: .55;
    --gooey-shadow: #1a2040; --gooey-shadow-opacity: .16;
    --gooey-bar: #ffffff; --gooey-bar-opacity: .5;
    --gooey-ring: #ffffff; --gooey-ring-stroke: rgba(20, 24, 40, .08);
    --gooey-icon: #1c1c1e;
    --gooey-tab-active: #007aff; --gooey-tab-inactive: #8e8e93;
    --gooey-focus: #007aff;
    display: block; width: 100%; max-width: 480px;
    -webkit-tap-highlight-color: transparent;
  }
  :host([theme="dark"]) {
    --gooey-glass: #ffffff; --gooey-glass-opacity: .1;
    --gooey-rim: #ffffff; --gooey-rim-opacity: .22;
    --gooey-highlight: #ffffff; --gooey-highlight-opacity: .32;
    --gooey-edge-tint: #6e8cff; --gooey-edge-tint-opacity: .4;
    --gooey-shadow: #000000; --gooey-shadow-opacity: .55;
    --gooey-bar: #ffffff; --gooey-bar-opacity: .08;
    --gooey-ring: #2c2c2e; --gooey-ring-stroke: rgba(255, 255, 255, .12);
    --gooey-icon: #ffffff;
    --gooey-tab-active: #0a84ff; --gooey-tab-inactive: #8e8e93;
    --gooey-focus: #0a84ff;
  }
  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) {
      --gooey-glass: #ffffff; --gooey-glass-opacity: .1;
      --gooey-rim: #ffffff; --gooey-rim-opacity: .22;
      --gooey-highlight: #ffffff; --gooey-highlight-opacity: .32;
      --gooey-edge-tint: #6e8cff; --gooey-edge-tint-opacity: .4;
      --gooey-shadow: #000000; --gooey-shadow-opacity: .55;
      --gooey-bar: #ffffff; --gooey-bar-opacity: .08;
      --gooey-ring: #2c2c2e; --gooey-ring-stroke: rgba(255, 255, 255, .12);
      --gooey-icon: #ffffff;
      --gooey-tab-active: #0a84ff; --gooey-tab-inactive: #8e8e93;
      --gooey-focus: #0a84ff;
    }
  }
  .wrap { position: relative; width: 100%; aspect-ratio: ${VB.w} / ${VB.h}; }
  .frost { position: absolute; inset: 0; pointer-events: none; }
  .f {
    position: absolute; border-radius: 50%;
    backdrop-filter: blur(var(--gooey-blur)) saturate(var(--gooey-saturate));
    -webkit-backdrop-filter: blur(var(--gooey-blur)) saturate(var(--gooey-saturate));
  }
  .f.bar { inset: 0; border-radius: 0; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .fl-shadow { flood-color: var(--gooey-shadow); flood-opacity: var(--gooey-shadow-opacity); }
  .fl-glass { flood-color: var(--gooey-glass); flood-opacity: var(--gooey-glass-opacity); }
  .fl-tint { flood-color: var(--gooey-edge-tint); flood-opacity: var(--gooey-edge-tint-opacity); }
  .fl-rim { flood-color: var(--gooey-rim); flood-opacity: var(--gooey-rim-opacity); }
  .fl-hi { flood-color: var(--gooey-highlight); flood-opacity: var(--gooey-highlight-opacity); }
  .hit { cursor: pointer; outline: none; }
  .focus { opacity: 0; transition: opacity .15s; stroke: var(--gooey-focus); }
  .hit:focus-visible .focus { opacity: 1; }
  .ico { fill: none; stroke: var(--gooey-icon); color: var(--gooey-icon); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
  .tab .glyph { fill: none; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; transition: stroke .2s; }
  .act { pointer-events: none; }
  :host([data-open]) .act { pointer-events: auto; }
</style>
<div class="wrap">
  <div class="frost" aria-hidden="true">
    ${showBar ? '<div class="f bar"></div>' : ''}
    <div class="f" data-f="core"></div><div class="f" data-f="b0"></div><div class="f" data-f="b1"></div><div class="f" data-f="b2"></div>
  </div>
  <svg viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" part="svg">
    <defs>
      <!-- Gooey glass: blur + alpha threshold gives the merged shape, then it's painted as glass -->
      <filter id="${id}-goo" filterUnits="userSpaceOnUse" x="200" y="200" width="1200" height="800" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b"/>
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 30 -12" result="shape"/>
        <feGaussianBlur in="shape" stdDeviation="14" result="sb"/>
        <feOffset in="sb" dy="10" result="so"/>
        <feFlood class="fl-shadow" result="sc"/>
        <feComposite in="sc" in2="so" operator="in" result="s1"/>
        <feComposite in="s1" in2="shape" operator="out" result="shadow"/>
        <feFlood class="fl-glass" result="gc"/>
        <feComposite in="gc" in2="shape" operator="in" result="body"/>
        <feOffset in="shape" dy="-10" result="up"/>
        <feComposite in="shape" in2="up" operator="out" result="botA"/>
        <feGaussianBlur in="botA" stdDeviation="5" result="botB"/>
        <feComposite in="botB" in2="shape" operator="in" result="botC"/>
        <feFlood class="fl-tint" result="tc"/>
        <feComposite in="tc" in2="botC" operator="in" result="tint"/>
        <feMorphology in="shape" operator="erode" radius="3" result="er"/>
        <feComposite in="shape" in2="er" operator="out" result="rimA"/>
        <feFlood class="fl-rim" result="rc"/>
        <feComposite in="rc" in2="rimA" operator="in" result="rim"/>
        <feOffset in="shape" dy="9" result="dn"/>
        <feComposite in="shape" in2="dn" operator="out" result="topA"/>
        <feGaussianBlur in="topA" stdDeviation="3" result="topB"/>
        <feComposite in="topB" in2="shape" operator="in" result="topC"/>
        <feFlood class="fl-hi" result="hc"/>
        <feComposite in="hc" in2="topC" operator="in" result="top"/>
        <feMerge><feMergeNode in="shadow"/><feMergeNode in="body"/><feMergeNode in="tint"/><feMergeNode in="rim"/><feMergeNode in="top"/></feMerge>
      </filter>
      <filter id="${id}-bar" filterUnits="userSpaceOnUse" x="300" y="560" width="1000" height="360" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 100 0" result="solid"/>
        <feGaussianBlur in="solid" stdDeviation="16" result="sb"/>
        <feOffset in="sb" dy="10" result="so"/>
        <feFlood class="fl-shadow" result="sc"/>
        <feComposite in="sc" in2="so" operator="in" result="s1"/>
        <feComposite in="s1" in2="solid" operator="out" result="shadow"/>
        <feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>

    ${showBar ? `
    <path part="bar" d="${BAR_D(ident, (r) => r)}" filter="url(#${id}-bar)"
          style="fill: var(--gooey-bar); fill-opacity: var(--gooey-bar-opacity); stroke: var(--gooey-rim); stroke-opacity: var(--gooey-rim-opacity)" stroke-width="2.5"/>` : ''}

    ${showTabs ? this._tabs.map((t, i) => `
    <g class="hit tab" data-tab="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.label)}" transform="translate(${tabX[i]} 740)">
      <circle class="focus" r="58" fill="none" stroke-width="4" stroke-dasharray="8 8"/>
      <circle r="60" fill="transparent"/>
      <g class="glyph">${t.icon}</g>
    </g>`).join('') : ''}

    <g filter="url(#${id}-goo)" fill="#000">
      <circle data-k="core" cx="${C.x}" cy="${C.y}" r="${CORE_R}"/>
      <circle data-k="b0" r="0"/><circle data-k="b1" r="0"/><circle data-k="b2" r="0"/>
      <circle data-k="n0" r="0"/><circle data-k="n1" r="0"/><circle data-k="n2" r="0"/>
      <circle data-k="drop" r="0"/>
    </g>

    <circle data-k="ring" cx="${C.x}" cy="${C.y}" r="50" style="fill: var(--gooey-ring); stroke: var(--gooey-ring-stroke)" stroke-width="2" opacity="0"/>

    ${this._actions.map((a, i) => `<g class="ico" data-k="i${i}" opacity="0">${a.icon}</g>`).join('')}

    <g class="ico" data-k="plus" transform="translate(${C.x} ${C.y})"><path d="M-24 0 H24 M0 -24 V24" stroke-width="6"/></g>

    <g class="hit" data-k="main" tabindex="0" role="button" aria-label="Open actions" aria-expanded="false">
      <circle class="focus" cx="${C.x}" cy="${C.y}" r="80" fill="none" stroke-width="4" stroke-dasharray="8 8"/>
      <circle cx="${C.x}" cy="${C.y}" r="72" fill="transparent"/>
    </g>

    ${this._actions.map((a, i) => `
    <g class="hit act" data-act="${i}" tabindex="-1" role="button" aria-label="${esc(a.label)}" transform="translate(${C.x + TARGETS[i].x} ${C.y + TARGETS[i].y})">
      <circle class="focus" r="${BUBBLE_R + 12}" fill="none" stroke-width="4" stroke-dasharray="8 8"/>
      <circle r="${BUBBLE_R + 2}" fill="transparent"/>
    </g>`).join('')}
  </svg>
</div>`;

      const q = (k) => this.shadowRoot.querySelector(`[data-k="${k}"]`);
      const qf = (k) => this.shadowRoot.querySelector(`[data-f="${k}"]`);
      this._el = {
        core: q('core'), ring: q('ring'), plus: q('plus'), drop: q('drop'),
        b: [q('b0'), q('b1'), q('b2')], n: [q('n0'), q('n1'), q('n2')], i: [q('i0'), q('i1'), q('i2')],
        f: { core: qf('core'), b: [qf('b0'), qf('b1'), qf('b2')] },
      };
      this._wrap = this.shadowRoot.querySelector('.wrap');
      this._barFrost = this.shadowRoot.querySelector('.f.bar');
      this._main = q('main');
      this._acts = [...this.shadowRoot.querySelectorAll('[data-act]')];

      const activate = (el, fn) => {
        el.addEventListener('click', fn);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
      };
      activate(this._main, () => this.toggle());
      this._acts.forEach((el) => activate(el, () => {
        if (!this.isOpen) return;
        const a = this._actions[+el.dataset.act];
        this.dispatchEvent(new CustomEvent('gooey-action', { detail: { id: a.id, label: a.label }, bubbles: true, composed: true }));
        this.close();
        this._main.focus();
      }));
      this.shadowRoot.querySelectorAll('[data-tab]').forEach((el) => activate(el, () => {
        this.activeTab = el.dataset.tab;
        this.dispatchEvent(new CustomEvent('gooey-tab', { detail: { id: el.dataset.tab }, bubbles: true, composed: true }));
      }));

      this._paintTabs();
      this._syncA11y();
      this._fitBarFrost();
      this._draw(this._p);
    }

    // The bar's blur layer is clipped to the bar shape (with its notch), in CSS pixels.
    _fitBarFrost() {
      if (!this._barFrost || !this._wrap) return;
      const s = this._wrap.clientWidth / VB.w;
      if (!s) return;
      const P = (x, y) => `${((x - VB.x) * s).toFixed(2)} ${((y - VB.y) * s).toFixed(2)}`;
      const R = (r) => (r * s).toFixed(2);
      this._barFrost.style.clipPath = `path('${BAR_D(P, R)}')`;
    }

    _paintTabs() {
      if (!this.shadowRoot) return;
      this.shadowRoot.querySelectorAll('[data-tab]').forEach((el) => {
        const on = el.dataset.tab === this._activeTab;
        el.querySelector('.glyph').style.stroke = on ? 'var(--gooey-tab-active)' : 'var(--gooey-tab-inactive)';
        el.setAttribute('aria-current', on ? 'page' : 'false');
      });
    }

    _syncA11y() {
      const open = this.isOpen;
      this.toggleAttribute('data-open', open);
      this._main.setAttribute('aria-expanded', String(open));
      this._main.setAttribute('aria-label', open ? 'Close actions' : 'Open actions');
      this._acts.forEach((a) => { a.setAttribute('tabindex', open ? '0' : '-1'); a.setAttribute('aria-hidden', String(!open)); });
    }

    _set(open) {
      const t = open ? 1 : 0;
      if (t === this._target) return;
      this._target = t;
      this._syncA11y();
      this.dispatchEvent(new CustomEvent('gooey-toggle', { detail: { open }, bubbles: true, composed: true }));
      if (!this._raf) this._raf = requestAnimationFrame(this._tick);
    }

    // The first frame that moves the goo makes the browser set up the filter and blur
    // layers on the GPU, which can freeze for a few hundred ms once per browser session.
    // Paying that while idle keeps it off the first tap. At p = 0.04 the first bubble is
    // still tucked inside the button, so this frame looks the same as the resting state.
    _warmUp() {
      if (this._p !== 0 || this._target !== 0 || this._raf) return;
      this._draw(0.04);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (this._p === 0 && !this._raf) this._draw(0);
      }));
    }

    _tick(now) {
      if (this._last == null) this._last = now;
      // Capped so a dropped frame slows the goo down instead of skipping part of it.
      const dt = Math.min((now - this._last) / 1000, 1 / 30);
      this._last = now;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const speed = Math.max(0.05, parseFloat(this.getAttribute('speed')) || 1);
      const dur = (reduce ? 0.18 : this._target === 1 ? 1 : 0.85) / speed;
      const step = dt / dur;
      this._p = this._target > this._p ? Math.min(this._target, this._p + step) : Math.max(this._target, this._p - step);
      this._draw(this._p);
      if (this._p !== this._target) this._raf = requestAnimationFrame(this._tick);
      else { this._raf = null; this._last = null; }
    }

    // Place a round blur disc under a droplet (percentages of the visible box)
    _frost(el, cx, cy, r) {
      if (!el) return;
      const rr = Math.max(0, r * 0.94);
      const st = el.style;
      if (rr < 1) { st.display = 'none'; return; }
      st.display = '';
      st.left = `${((cx - rr - VB.x) / VB.w) * 100}%`;
      st.top = `${((cy - rr - VB.y) / VB.h) * 100}%`;
      st.width = `${((2 * rr) / VB.w) * 100}%`;
      st.height = `${((2 * rr) / VB.h) * 100}%`;
    }

    _draw(p) {
      const E = this._el; if (!E) return;
      const set = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); };

      const drain = easeInOut(clamp((p - 0.1) / 0.6));
      const coreR = CORE_R * (1 - drain);
      set(E.core, { r: coreR.toFixed(2) });
      this._frost(E.f.core, C.x, C.y, coreR);
      set(E.ring, { opacity: clamp((p - 0.18) / 0.35).toFixed(3) });
      set(E.plus, { transform: `translate(${C.x} ${C.y}) rotate(${(135 * easeInOut(p)).toFixed(2)})` });

      for (let i = 0; i < 3; i++) {
        const l = clamp((p - DELAYS[i]) / SPAN);
        const m = easeOutBack(l ** 1.7);                       // slow stretch, then spring out
        const bend = Math.sin(Math.PI * l) * (i === 1 ? 0 : -40); // side bubbles swing on a curve
        const x = C.x + TARGETS[i].x * m;
        const y = C.y + TARGETS[i].y * m + bend;
        const r = l === 0 ? 0 : 36 + (BUBBLE_R - 36) * easeOut(l);
        set(E.b[i], { cx: x.toFixed(2), cy: y.toFixed(2), r: r.toFixed(2) });
        this._frost(E.f.b[i], x, y, r);

        // "neck" mass between button and bubble so the goo stretches before it snaps
        const d = Math.hypot(x - C.x, y - C.y);
        const nr = l === 0 ? 0 : Math.max(0, 40 - d * 0.16) * (1 - drain * 0.3);
        set(E.n[i], { cx: ((x + C.x) / 2).toFixed(2), cy: ((y + C.y) / 2).toFixed(2), r: nr.toFixed(2) });

        const io = clamp((l - 0.6) / 0.3);
        set(E.i[i], { opacity: io.toFixed(3), transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${((0.6 + 0.4 * io) * BUBBLE_R / 60).toFixed(3)})` });
      }

      const dl = clamp((p - 0.24) / 0.5);
      const dm = easeOut(dl);
      set(E.drop, {
        cx: (C.x + 150 * dm).toFixed(2), cy: (C.y - 70 * dm).toFixed(2),
        r: (dl > 0 && dl < 1 ? 20 * Math.sin(Math.PI * dl) : 0).toFixed(2),
      });
    }
  }

  if (!customElements.get('gooey-fab')) customElements.define('gooey-fab', GooeyFab);
})();
