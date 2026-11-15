import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

function classList() {
  const values = new Set();
  return {
    add(...names) { names.forEach((name) => values.add(name)); },
    remove(...names) { names.forEach((name) => values.delete(name)); },
    toggle(name, force) {
      if (force === true) values.add(name);
      else if (force === false) values.delete(name);
      else if (values.has(name)) values.delete(name);
      else values.add(name);
      return values.has(name);
    },
    contains(name) { return values.has(name); }
  };
}

function childElement(index) {
  return {
    className: "",
    offsetTop: index * 40,
    setAttribute() {},
    getAttribute() { return null; }
  };
}

function makeElement(id) {
  const listeners = new Map();
  const styleValues = new Map();
  let html = "";
  const element = {
    id,
    textContent: "",
    value: id === "speed" ? "1" : "",
    hidden: false,
    disabled: false,
    dataset: {},
    offsetWidth: 540,
    offsetTop: 0,
    children: [],
    style: {
      setProperty(name, value) { styleValues.set(name, String(value)); },
      getPropertyValue(name) { return styleValues.get(name) || ""; }
    },
    classList: classList(),
    listeners,
    addEventListener(type, handler) { listeners.set(type, handler); },
    removeEventListener(type) { listeners.delete(type); },
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    closest() { return null; },
    scrollTo() {},
    appendChild() {}
  };
  Object.defineProperty(element, "innerHTML", {
    get() { return html; },
    set(value) {
      html = String(value);
      if (id === "script") {
        const count = (html.match(/<p\b/g) || []).length;
        element.children = Array.from({ length: count }, (_, index) => childElement(index));
      } else if (id === "timeline") {
        const count = (html.match(/<button\b/g) || []).length;
        element.children = Array.from({ length: count }, (_, index) => childElement(index));
      }
    }
  });
  return element;
}

function makeContext(canvas) {
  const gradient = { addColorStop() {} };
  const context = {
    canvas,
    calls: [],
    fontSizes: [],
    textDraws: [],
    motionOps: [],
    globalAlpha: 1,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    font: "10px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    shadowBlur: 0,
    shadowColor: "transparent",
    save() {}, restore() {}, beginPath() {}, closePath() {}, fill() {}, stroke() {},
    moveTo(x, y) { this.motionOps.push(["moveTo", x, y]); },
    lineTo(x, y) { this.motionOps.push(["lineTo", x, y]); },
    arc(x, y, radius, start, end) { this.motionOps.push(["arc", x, y, radius, start, end]); },
    roundRect(x, y, width, height, radii) { this.motionOps.push(["roundRect", x, y, width, height, radii]); },
    rect(x, y, width, height) { this.motionOps.push(["rect", x, y, width, height]); },
    fillRect(x, y, width, height) { this.motionOps.push(["fillRect", x, y, width, height]); },
    strokeRect(x, y, width, height) { this.motionOps.push(["strokeRect", x, y, width, height]); },
    bezierCurveTo(x1, y1, x2, y2, x3, y3) { this.motionOps.push(["bezierCurveTo", x1, y1, x2, y2, x3, y3]); },
    quadraticCurveTo(x1, y1, x2, y2) { this.motionOps.push(["quadraticCurveTo", x1, y1, x2, y2]); },
    translate(x, y) { this.motionOps.push(["translate", x, y]); },
    scale(x, y) { this.motionOps.push(["scale", x, y]); },
    rotate(angle) { this.motionOps.push(["rotate", angle]); },
    setTransform(a, b, c, d, e, f) { this.motionOps.push(["setTransform", a, b, c, d, e, f]); },
    clearRect(x, y, width, height) { this.motionOps.push(["clearRect", x, y, width, height]); },
    fillText(value, x, y) {
      this.calls.push(String(value));
      const size = Number.parseFloat(String(this.font).match(/(\d+(?:\.\d+)?)px/)?.[1] || "0");
      this.fontSizes.push(size);
      this.textDraws.push({
        value: String(value),
        x,
        y,
        size,
        align: this.textAlign,
        width: this.measureText(String(value)).width
      });
    }, strokeText() {}, drawImage() {},
    setLineDash() {}, createRadialGradient() { return gradient; }, createLinearGradient() { return gradient; },
    measureText(value) { return { width: String(value).length * 8 }; }
  };
  return context;
}

export function loadDeck(filePath) {
  const html = fs.readFileSync(filePath, "utf8");
  const scriptMatches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => !/\bsrc\s*=/i.test(match[1]));
  if (scriptMatches.length === 0) throw new Error("no inline <script> found");
  const script = scriptMatches.map((match) => match[2]).join("\n;\n");

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const elements = new Map();
  for (const id of ids) elements.set(id, makeElement(id));
  const canvas = elements.get("diagram") || makeElement("diagram");
  canvas.width = 936;
  canvas.height = 960;
  const ctx = makeContext(canvas);
  canvas.getContext = () => ctx;
  elements.set("diagram", canvas);

  const documentListeners = new Map();
  const windowListeners = new Map();
  let clock = 1000;
  let raf = 0;
  const sandbox = {
    console,
    URL,
    URLSearchParams,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    innerWidth: 1440,
    innerHeight: 1000,
    devicePixelRatio: 1,
    performance: { now() { clock += 16; return clock; } },
    requestAnimationFrame(callback) {
      raf += 1;
      sandbox.__rafCallback = callback;
      sandbox.__rafCount = raf;
      return raf;
    },
    cancelAnimationFrame() {},
    setInterval() { return 1; },
    clearInterval() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    matchMedia() {
      return { matches: false, addEventListener() {}, removeEventListener() {} };
    },
    location: { href: "file:///tmp/static-deck.html", search: "" },
    history: { replaceState() {} },
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, makeElement(id));
        return elements.get(id);
      },
      querySelectorAll() { return []; },
      addEventListener(type, handler) { documentListeners.set(type, handler); },
      removeEventListener(type) { documentListeners.delete(type); },
      title: "",
      hidden: false,
      body: makeElement("body")
    },
    addEventListener(type, handler) { windowListeners.set(type, handler); },
    removeEventListener(type) { windowListeners.delete(type); },
    localStorage: { getItem() { return null; }, setItem() {} },
    Image: class { set src(_) {} }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  vm.createContext(sandbox);
  vm.runInContext(script, sandbox, { filename: path.basename(filePath) });
  if (!sandbox.window.deck) throw new Error("window.deck was not exposed");
  return { html, sandbox, deck: sandbox.window.deck, elements, documentListeners, windowListeners, ctx };
}

function rootAttributes(html) {
  const match = html.match(/<html\b([^>]*)>/i);
  if (!match) return {};
  const attributes = {};
  for (const item of match[1].matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)) attributes[item[1]] = item[2];
  return attributes;
}

function numericAttribute(attributes, name) {
  const value = Number(attributes[name]);
  return Number.isFinite(value) ? value : null;
}

export function validateDeck(filePath) {
  const errors = [];
  let loaded;
  try {
    loaded = loadDeck(filePath);
  } catch (error) {
    return { errors: [`load failed: ${error.message}`], presentation: null, deck: null, html: "" };
  }
  const { html, deck } = loaded;
  const presentation = deck.presentation;
  const root = rootAttributes(html);
  const orientation = root["data-orientation"] || "";
  const aspectRatio = root["data-aspect-ratio"] || "";
  const logicalWidth = numericAttribute(root, "data-logical-width");
  const logicalHeight = numericAttribute(root, "data-logical-height");
  const canvasWidth = numericAttribute(root, "data-canvas-width");
  const canvasHeight = numericAttribute(root, "data-canvas-height");
  const safeX = numericAttribute(root, "data-safe-x");
  const safeWidth = numericAttribute(root, "data-safe-width");

  if (!["landscape", "portrait"].includes(orientation)) errors.push("html data-orientation must be landscape or portrait");
  if (orientation === "landscape") {
    if (aspectRatio !== "16:9") errors.push("landscape template must declare data-aspect-ratio=16:9");
    if (logicalWidth !== 960 || logicalHeight !== 540) errors.push("landscape template must use a 960x540 logical stage");
    if (canvasWidth !== 864 || canvasHeight !== 300) errors.push("landscape content canvas must be 864x300");
  }
  if (orientation === "portrait") {
    if (aspectRatio !== "9:16") errors.push("portrait template must declare data-aspect-ratio=9:16");
    if (logicalWidth !== 540 || logicalHeight !== 960) errors.push("portrait template must use a 540x960 logical stage");
    if (canvasWidth !== 468 || canvasHeight !== 480) errors.push("portrait content canvas must be 468x480");
    if (!(safeX > 0)) errors.push("portrait template must declare a positive data-safe-x");
    if (!(safeWidth > 0) || safeX !== null && safeWidth !== logicalWidth - safeX * 2) {
      errors.push("portrait data-safe-width must equal stage width minus both safe insets");
    }
    if (!/class="safe-guide"/.test(html)) errors.push("portrait template must include the .safe-guide overlay");
    if (!/object-fit|COVER 安全区/.test(html)) errors.push("portrait template must document the Douyin cover-safe area");
  }

  const scriptCount = [...html.matchAll(/<script\b/gi)].length;
  const styleCount = [...html.matchAll(/<style\b/gi)].length;
  if (scriptCount < 1) errors.push("expected at least one inline script");
  if (styleCount < 1) errors.push("expected at least one inline style");
  if (/<script\b[^>]*\bsrc\s*=/i.test(html)) errors.push("external script src is not allowed");
  if (/<link\b[^>]*\bhref\s*=/i.test(html)) errors.push("external stylesheet or preload link is not allowed");
  if (/<(img|video|audio|source|iframe)\b[^>]*\bsrc\s*=\s*["']https?:/i.test(html)) errors.push("remote media src is not allowed");
  if (/url\(\s*["']?https?:/i.test(html)) errors.push("remote CSS url() is not allowed");
  if (/@import\s+url/i.test(html)) errors.push("CSS @import is not allowed");
  if (/\btype\s*=\s*["']module["']/i.test(html)) errors.push("module scripts are not allowed under file://");
  if (/\bimport\s*\(/.test(html)) errors.push("dynamic import() is not allowed");
  if (/\bfetch\s*\(/.test(html)) errors.push("fetch() is not allowed in a static deck");
  if (/\bXMLHttpRequest\b/.test(html)) errors.push("XMLHttpRequest is not allowed in a static deck");
  if (/\bnew\s+WebSocket\b/.test(html)) errors.push("WebSocket is not allowed in a static deck");
  if (/\bMath\.random\s*\(/.test(html)) errors.push("Math.random() makes frame state non-deterministic");
  if (/\bsetTimeout\s*\(/.test(html)) errors.push("setTimeout is not a timeline; use the presentation clock");
  if (/https?:\/\/(localhost|127\.0\.0\.1)/i.test(html)) errors.push("localhost dependency is not allowed");
  if (!/<canvas\b[^>]*\bid="diagram"/i.test(html)) errors.push("missing #diagram canvas");
  if (!/\bid="viewport"/i.test(html)) errors.push("missing #viewport");
  if (!/\bid="script"/i.test(html)) errors.push("missing narration panel #script");
  if (!/\bid="timeline"/i.test(html)) errors.push("missing #timeline navigation");
  for (const id of ["play", "prev", "next", "prevPage", "nextPage", "replay", "restart", "chapters", "speed", "clean"]) {
    if (!new RegExp(`\\bid="${id}"`).test(html)) errors.push(`missing control #${id}`);
  }
  if (/class="(?:eyebrow|slide-footer)"/.test(html)) errors.push("slide header/footer chrome must not be rendered");

  if (!presentation || typeof presentation !== "object") {
    errors.push("presentation object is missing");
    return { errors, presentation, deck, html };
  }
  if (!presentation.title) errors.push("presentation.title is required");
  if (!presentation.sources) errors.push("presentation.sources is required");
  if (!presentation.theme || typeof presentation.theme !== "object") {
    errors.push("presentation.theme is required");
  } else {
    if (!presentation.theme.id) errors.push("presentation.theme.id is required");
    if (!presentation.theme.motionProfile) errors.push("presentation.theme.motionProfile is required");
    const tokens = presentation.theme.tokens;
    if (!tokens || typeof tokens !== "object") {
      errors.push("presentation.theme.tokens is required");
    } else {
      for (const token of ["background", "surface", "text", "muted", "accent", "accentSecondary", "line"]) {
        if (!tokens[token]) errors.push(`presentation.theme.tokens.${token} is required`);
      }
    }
  }
  if (!Array.isArray(presentation.episodes) || presentation.episodes.length === 0) {
    errors.push("presentation.episodes must be a non-empty array");
    return { errors, presentation, deck, html };
  }

  const keys = new Set();
  const layouts = new Set();
  let slideCount = 0;
  let stepCount = 0;
  let duration = 0;
  for (const [episodeIndex, episode] of presentation.episodes.entries()) {
    if (!episode.name) errors.push(`episode ${episodeIndex}: name is required`);
    if (!Array.isArray(episode.slides) || episode.slides.length === 0) {
      errors.push(`episode ${episodeIndex}: slides must be a non-empty array`);
      continue;
    }
    for (const [pageIndex, slide] of episode.slides.entries()) {
      slideCount += 1;
      const label = `episode ${episodeIndex} slide ${pageIndex}`;
      for (const field of ["key", "scene", "layout", "title", "sub", "tip"]) {
        if (!slide[field]) errors.push(`${label}: ${field} is required`);
      }
      const idleKinds = new Set(["pulse", "scan", "drift", "glint", "orbit"]);
      if (!slide.idle) errors.push(`${label}: idle motion is required`);
      else if (!idleKinds.has(slide.idle)) errors.push(`${label}: unsupported idle motion ${slide.idle}`);
      if (slide.loop === false) errors.push(`${label}: idle animation cannot be disabled with loop=false`);
      if (!(slide.seconds > 0)) errors.push(`${label}: seconds must be positive`);
      if (!Array.isArray(slide.lines) || slide.lines.length === 0) errors.push(`${label}: lines must be non-empty`);
      if (!Array.isArray(slide.cues)) errors.push(`${label}: cues must be an array`);
      if (!Array.isArray(slide.beatSeconds)) errors.push(`${label}: beatSeconds must be an array`);
      if (Array.isArray(slide.lines) && Array.isArray(slide.cues) && slide.lines.length !== slide.cues.length) {
        errors.push(`${label}: lines and cues must have the same length`);
      }
      if (Array.isArray(slide.lines) && Array.isArray(slide.beatSeconds) && slide.lines.length !== slide.beatSeconds.length) {
        errors.push(`${label}: lines and beatSeconds must have the same length`);
      }
      if (keys.has(slide.key)) errors.push(`${label}: duplicate key ${slide.key}`);
      keys.add(slide.key);
      if (slide.layout) layouts.add(slide.layout);
      if (Array.isArray(slide.beatSeconds)) {
        if (slide.beatSeconds.some((value) => !(value > 0))) errors.push(`${label}: every beat must be positive`);
        const sum = slide.beatSeconds.reduce((totalBeat, value) => totalBeat + value, 0);
        if (Math.abs(sum - slide.seconds) > 0.51) errors.push(`${label}: beatSeconds sum ${sum} does not match seconds ${slide.seconds}`);
        stepCount += slide.beatSeconds.length;
        duration += slide.seconds;
      }
    }
  }

  if (typeof deck.changeEpisode !== "function" || typeof deck.go !== "function" || typeof deck.draw !== "function") {
    errors.push("deck debug surface is incomplete");
    return { errors, presentation, deck, html };
  }
  for (let episodeIndex = 0; episodeIndex < presentation.episodes.length; episodeIndex += 1) {
    const slides = presentation.episodes[episodeIndex].slides;
    deck.changeEpisode(episodeIndex);
    for (let pageIndex = 0; pageIndex < slides.length; pageIndex += 1) {
      for (let stepIndex = 0; stepIndex < slides[pageIndex].lines.length; stepIndex += 1) {
        deck.go(pageIndex, stepIndex);
        try {
          deck.draw(0, 0);
          deck.draw(0.5, 1.3);
          deck.draw(1, 2.6);
        } catch (error) {
          errors.push(`render failed at episode ${episodeIndex} slide ${pageIndex} step ${stepIndex}: ${error.message}`);
        }
      }
    }
  }
  for (const scene of deck.missingScenes || []) errors.push(`no renderer registered for scene: ${scene}`);
  if (slideCount > 1 && layouts.size < 2) errors.push("multi-slide decks must use at least two layout variants");

  return {
    errors,
    presentation,
    deck,
    html,
    orientation,
    aspectRatio,
    logicalWidth,
    logicalHeight,
    canvasWidth,
    canvasHeight,
    safeX,
    safeWidth,
    slideCount,
    stepCount,
    duration,
    layouts,
    scenes: new Set(presentation.episodes.flatMap((episode) => episode.slides.map((slide) => slide.scene)))
  };
}

export function templatePath(kind = "landscape") {
  if (!["landscape", "portrait"].includes(kind)) throw new Error(`unknown template kind: ${kind}`);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), `../assets/templates/static-deck/${kind}.html`);
}

export function defaultTemplatePath() {
  return templatePath("landscape");
}
