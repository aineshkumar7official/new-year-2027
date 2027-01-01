// SITE_URL and the other settings are in settings.js

// ---------- Color themes ----------

// Every color on the page is written in its Gold version, then shifted to the chosen
// theme by tint(). Each theme needs only:
// accent: what gold turns into. night: what the blue night turns into, as
// [hue, how colorful, how light], where 1 = the same as in Gold. The nights are calmer
// and darker than their accent, so the bow and arrow always stand out.
const THEMES = {
  Gold: null, // the original colors
  Red: { accent: "#FF6166", night: [18, 0.6, 0.92] },
  Orange: { accent: "#FF9233", night: [48, 0.42, 0.92] },
  Yellow: { accent: "#FFEE4A", night: [103, 0.36, 0.92] },
  Green: { accent: "#4ADE80", night: [160, 0.5, 0.92] },
  Blue: { accent: "#55AAFF", night: [258, 1, 0.92] },
  Indigo: { accent: "#9091FF", night: [280, 1, 0.92] },
  Violet: { accent: "#C08AFF", night: [306, 0.8, 0.92] },
  Pink: { accent: "#FF8AC8", night: [350, 0.6, 0.92] },
  Silver: { accent: "#D3DBE6", night: [250, 0.3, 1.1] },
  Brown: { accent: "#CF9565", night: [55, 0.3, 0.9] },
  Black: { accent: "#F4F4F4", night: [0, 0, 0.6] },
  Gray: { accent: "#AEB2B8", night: [260, 0.07, 1.25] },
};
let theme = null;
const tintCache = new Map(); // each color is worked out once per theme

// Colors as lightness, colorfulness and hue (OKLCH), which matches how eyes see them
function toLch(rgb) {
  const [r, g, b] = rgb.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, c), ((Math.atan2(c, a) * 180) / Math.PI + 360) % 360];
}

function fromLch([light, chroma, hue]) {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const c = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (light + 0.3963377774 * a + 0.2158037573 * c) ** 3;
  const m = (light - 0.1055613458 * a - 0.0638541728 * c) ** 3;
  const s = (light - 0.0894841775 * a - 1.291485548 * c) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => {
    const level = Math.min(1, Math.max(0, value));
    return Math.round(255 * (level <= 0.0031308 ? 12.92 * level : 1.055 * level ** (1 / 2.4) - 0.055));
  });
}

const readColor = (color) => (color[0] === "#"
  ? [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
  : color.split(" ").map(Number));
const GOLD_LCH = toLch(readColor("#FFD166"));

// A color's red, green and blue in the current theme
function getTones(color) {
  if (tintCache.has(color)) return tintCache.get(color);
  let tones = readColor(color);
  if (theme) {
    const [light, chroma, hue] = toLch(tones);
    const accent = toLch(readColor(theme.accent));
    const [nightHue, colorful, lightness] = theme.night;
    const strength = Math.min(1, chroma / GOLD_LCH[1]); // near-white colors stay near-white
    const toAccent = (turn) => [
      light * (1 + (accent[0] / GOLD_LCH[0] - 1) * strength), (chroma * accent[1]) / GOLD_LCH[1], accent[2] + turn,
    ];
    if (hue > 190 && hue < 325) { // blues: the night, the snow and the ice
      const keepsLight = Math.min(1, Math.max(0, (light - 0.7) / 0.14));
      tones = fromLch([light * (lightness + (1 - lightness) * keepsLight), chroma * colorful, nightHue + (hue - 262) * 0.25]);
    } else if (hue > 30 && hue < 125) tones = fromLch(toAccent((hue - GOLD_LCH[2]) * 0.3)); // golds
    else tones = fromLch(toAccent(hue < 30 || hue > 325 ? -28 : 28)); // the other fireworks: neighbors of the accent
  }
  tintCache.set(color, tones);
  return tones;
}

// The same, as text in the style it came in: "#FFD166" or "255 209 102"
function tint(color) {
  const tones = getTones(color);
  return color[0] === "#" ? `#${tones.map((tone) => tone.toString(16).padStart(2, "0")).join("")}` : tones.join(" ");
}

function mixTones(from, to, amount, alpha = 1) {
  const end = getTones(to);
  return `rgb(${getTones(from).map((tone, i) => tone + (end[i] - tone) * amount).join(" ")} / ${alpha})`;
}

// The Gold versions of the colors in style.css
const PAGE_COLORS = {
  "--navy": "11 21 48", "--ice": "143 216 255", "--gold": "255 209 102",
  "--panel-color": "19 32 70", "--shade": "5 10 26", "--idle": "42 58 102", "--idle-text": "195 211 234",
};

function setTheme(name) {
  theme = THEMES[name] ?? null;
  tintCache.clear();
  for (const [variable, color] of Object.entries(PAGE_COLORS)) {
    document.documentElement.style.setProperty(variable, tint(color));
  }
  document.querySelector('meta[name="theme-color"]').content = tint("#0B1530");

  // The colors the drawings share
  GOLD = tint("#FFD166");
  SPARKLE_COLOR = tint("#8FD8FF");
  NAVY = tint("#0B1530");
  LIGHT_COLOR = tint("255 168 66");
  NIGHT = tint("#1B3270");
  OUTLINE = tint("#0A1230");
  HOT = tint("#FFF6DC");
  BULB_COLORS = [GOLD, SPARKLE_COLOR, SNOW_COLOR];
  SPARKLE_COLORS = [GOLD, GOLD, SPARKLE_COLOR, SNOW_COLOR];
  const oldColors = [...FIREWORK_COLORS, yearGlow];
  yearGlow = tint("255 236 180");
  FIREWORK_COLORS = ["255 209 102", "143 216 255", "245 249 255", "255 138 160", "124 242 154"].map(tint);
  const newColors = [...FIREWORK_COLORS, yearGlow];
  const recolor = (color) => newColors[oldColors.indexOf(color)] ?? color;
  for (const rocket of fireworks.rockets) rocket.color = recolor(rocket.color);
  for (const burst of fireworks.bursts) burst.colors = burst.colors.map(recolor);
  finaleName.style.removeProperty("--burst");

  // Repaint straight away, also when nothing is moving
  draw();
  drawScene();
}

// ---------- Falling snow, drawn on one canvas behind the greeting ----------

const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const SNOW_COLOR = "#F5F9FF";
let SPARKLE_COLOR = "#8FD8FF";

let width = 0;
let height = 0;
let flakes = [];
let lastTime = 0;
let frameId = 0;

const random = (min, max) => min + Math.random() * (max - min);

function createFlake() {
  const depth = Math.random(); // 0 = far away, 1 = close
  return {
    x: random(0, width),
    y: random(0, height),
    radius: 0.8 + depth * 2.2,
    speed: 18 + depth * 37, // pixels per second; closer flakes fall faster
    opacity: 0.3 + depth * 0.5,
    sway: random(4, 14),
    phase: random(0, Math.PI * 2),
    sparkle: Math.random() < 0.12,
  };
}

function resize() {
  const oldWidth = width;
  const oldHeight = height;
  width = window.innerWidth;
  height = window.innerHeight;

  // Sharp on high-resolution screens, capped at 2x to stay smooth on phones
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Keep existing flakes in place, so a hiding address bar doesn't reset the snow
  for (const flake of flakes) {
    flake.x *= width / oldWidth;
    flake.y *= height / oldHeight;
  }

  // Bigger screens get more flakes, up to 160
  const count = Math.min(160, Math.max(45, Math.round((width * height) / 6500)));
  while (flakes.length < count) flakes.push(createFlake());
  flakes.length = count;

  draw();
}

function drawSparkle(context, x, y, size) {
  context.beginPath();
  context.moveTo(x, y - size);
  context.quadraticCurveTo(x, y, x + size, y);
  context.quadraticCurveTo(x, y, x, y + size);
  context.quadraticCurveTo(x, y, x - size, y);
  context.quadraticCurveTo(x, y, x, y - size);
  context.fill();
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const flake of flakes) {
    const x = flake.x + Math.sin(flake.phase) * flake.sway;

    if (flake.sparkle) {
      ctx.globalAlpha = 0.6 + Math.sin(flake.phase * 2) * 0.35; // twinkle
      ctx.fillStyle = SPARKLE_COLOR;
      drawSparkle(ctx, x, flake.y, flake.radius * 3);
    } else {
      ctx.globalAlpha = flake.opacity;
      ctx.fillStyle = SNOW_COLOR;
      ctx.beginPath();
      ctx.arc(x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
}

function animate(time) {
  // Use elapsed time so the speed matches on 60Hz and 120Hz screens.
  // The cap prevents a jump after switching back to this tab.
  const seconds = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  for (const flake of flakes) {
    flake.y += flake.speed * seconds;
    flake.phase += 0.8 * seconds;

    if (flake.y > height + 10) {
      flake.y = -10;
      flake.x = random(0, width);
    }
  }

  draw();
  frameId = requestAnimationFrame(animate);
}

// Snow stays still if the device asks for reduced motion
function updateMotion() {
  cancelAnimationFrame(frameId);
  if (reducedMotion.matches) {
    draw();
  } else {
    lastTime = performance.now();
    frameId = requestAnimationFrame(animate);
  }
}

window.addEventListener("resize", resize);
reducedMotion.addEventListener("change", updateMotion);

resize();
updateMotion();

// ---------- Guest name and resolution ----------

// Kept in memory only: never saved, sent or added to the link
const guest = { name: "", resolution: "" };

const popup = document.getElementById("popup");
const nameStep = document.getElementById("name-step");
const nameInput = document.getElementById("name-input");
const nameError = document.getElementById("name-error");
const resolutionStep = document.getElementById("resolution-step");
const colorStep = document.getElementById("color-step");
const actions = document.getElementById("actions");
const colorCorner = document.getElementById("color-corner");
const colorButton = document.getElementById("color-button");
const colorHint = document.getElementById("color-hint");
const colorMenu = document.getElementById("color-menu"); // opens from the corner
let colorHintNeeded = true; // until the corner menu has been opened once
let colorHintTimer = 0;
const resolutionInput = document.getElementById("resolution-input");
const stageTitle = document.getElementById("stage-title");
const nameElements = document.querySelectorAll("[data-guest-name]");

// Tidies spaces and limits the length. Returns "" if nothing visible is left.
function cleanName(text) {
  const tidy = (text || "").replace(/\s+/g, " ").trim();
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(tidy)) return "";
  return Array.from(tidy).slice(0, MAX_NAME_LENGTH).join("").trim();
}

// The screen height with the address bar showing (100svh), which stays the same when
// the bar hides. Measured with an invisible element.
const heightProbe = document.createElement("div");
heightProbe.style.cssText = "position: fixed; top: 0; width: 0; height: 100svh; visibility: hidden";
document.body.append(heightProbe);
const getSteadyHeight = () => heightProbe.offsetHeight || window.innerHeight; // 0 in older browsers

// Runs "action" when the screen really changes size or turns, not when the address bar moves
function onScreenChange(action) {
  const getSize = () => `${document.documentElement.clientWidth} x ${getSteadyHeight()}`;
  let size = getSize();
  window.addEventListener("resize", () => {
    if (getSize() === size) return;
    size = getSize();
    action();
  });
}

// Shrinks a name until it fits its width on one or two lines
function fitName(element) {
  element.style.fontSize = "";
  element.style.overflowWrap = "";
  if (element.clientWidth === 0) return; // its screen is hidden

  let size = parseFloat(getComputedStyle(element).fontSize);
  const screenHeight = getSteadyHeight();
  const { paddingTop, paddingBottom } = getComputedStyle(finale);
  const finalePadding = parseFloat(paddingTop) + parseFloat(paddingBottom);

  const fits = () => {
    const style = getComputedStyle(element);
    const textHeight = element.clientHeight - parseFloat(style.paddingTop);
    const lines = Math.round(textHeight / parseFloat(style.lineHeight));
    // Leave room for the greeting, resolution and Replay button
    const leavesRoom = element.clientHeight <= screenHeight * 0.42 &&
      words.offsetHeight + finalePadding <= Math.max(screenHeight, 360) + 1;
    return element.scrollWidth <= element.clientWidth && lines <= 2 && leavesRoom;
  };

  while (size > 16 && !fits()) {
    size *= 0.95;
    element.style.fontSize = `${size}px`;
  }

  // Last resort for one very long word: let it break onto a second line
  if (!fits()) element.style.overflowWrap = "anywhere";
}

function fitNames() {
  document.querySelectorAll(".name").forEach(fitName);
}

function setGuestName(text) {
  guest.name = cleanName(text);
  // textContent treats the name as plain text, so a link can't inject HTML
  for (const element of nameElements) {
    element.textContent = guest.name;
    element.dataset.text = guest.name; // copied by CSS for the firework glow
    element.parentElement.style.setProperty("--letters", Array.from(guest.name).length + 4); // longer names are smaller
  }
  fitNames();
}

onScreenChange(fitNames);
document.fonts.addEventListener("loadingdone", () => {
  fitNames(); // real font, real width
  if (shot.phase !== "finale") return;
  if (!finaleFontsReady) finishWriting(); // the letters just changed shape, so show the real text
  fitPanel();
});

// ---------- Popup: name, then resolution, then the canvas ----------

let personalLink = false; // the name came with the link, so its step is skipped

// The popup is one window: it glides and resizes from one step to the next
function glidePanel(from, step) {
  if (!from || reducedMotion.matches) return;
  const to = step.getBoundingClientRect();
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  step.animate([
    { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})` },
    { transform: "none" },
  ], { duration: 320, easing: "cubic-bezier(0.3, 0.9, 0.4, 1)" });
  for (const child of step.children) {
    child.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: 320 });
  }
}

// While picking a color, the bow waits beside the popup if there is room, so it can be seen
let waitingAim = null; // where the bow really starts
function showBowBeside(step) {
  waitingAim = { ...shot.aim };
  const gap = (layout.width - step.offsetWidth) / 2;
  shot.aim = {
    x: gap > 90 ? (gap / 2 - layout.centerX) / layout.aimRange : -Math.abs(shot.aim.x),
    y: gap > 90 ? 0 : shot.aim.y,
  };
  showStatus();
  drawScene();
}

// Then it swings over to where aiming starts
function swingBowBack() {
  if (!waitingAim) return;
  const from = shot.aim;
  const to = waitingAim;
  waitingAim = null;
  const start = performance.now();
  let latest = from;
  const step = (time) => {
    if (drag || shot.phase !== "ready" || shot.aim !== latest) return; // already aiming
    const amount = reducedMotion.matches ? 1 : smooth((time - start) / 450);
    latest = { x: mix(from.x, to.x, amount), y: mix(from.y, to.y, amount) };
    shot.aim = latest;
    showStatus();
    drawScene();
    if (amount < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function showStep(step) {
  const before = popup.open ? document.querySelector(".panel:not([hidden])")?.getBoundingClientRect() : null;
  nameStep.hidden = step !== nameStep;
  resolutionStep.hidden = step !== resolutionStep;
  colorStep.hidden = step !== colorStep;
  popup.setAttribute("aria-labelledby", step.querySelector("h2").id);
  popup.classList.toggle("see-through", step === colorStep); // the real page behind it is the preview
  for (const item of document.querySelectorAll("[data-name-only]")) item.hidden = personalLink;
  if (!popup.open) popup.showModal();
  glidePanel(before, step);
  if (step === colorStep) showBowBeside(step);
  updateColorCorner();
  fitNames();
}

nameStep.addEventListener("submit", (event) => {
  event.preventDefault(); // stay on this page
  setGuestName(nameInput.value);

  if (!guest.name) {
    nameError.textContent = "Please enter your name";
    nameInput.setAttribute("aria-invalid", "true");
    nameInput.focus();
    return;
  }

  showStep(resolutionStep);
  resolutionInput.focus();
});

nameInput.addEventListener("input", () => {
  nameError.textContent = "";
  nameInput.removeAttribute("aria-invalid");
});

resolutionStep.addEventListener("submit", (event) => {
  event.preventDefault();
  guest.resolution = resolutionInput.value.trim(); // blank is fine
  showStep(colorStep);
  document.getElementById("color-title").focus({ preventScroll: true });
});

colorStep.addEventListener("submit", (event) => {
  event.preventDefault();
  popup.close();
});

// Also runs for the Escape key or a phone's back gesture: that skips
// the optional steps, but the popup comes back if we still need a name
popup.addEventListener("close", () => {
  if (!guest.name) {
    showStep(nameStep);
    return;
  }
  window.scrollTo(0, 0);
  stageTitle.focus({ preventScroll: true });
  swingBowBack();
  updateColorCorner();
  showColorHint();
});

// ---------- Archery scene: first person, with the target far away ----------

let NAVY = "#0B1530";
let GOLD = "#FFD166";
const TARGET_DISTANCE = 14; // bigger = further away
const NOCK_DISTANCE = 0.42; // the arrow's back end, right in front of your eye
const TIP_DISTANCE = 1.45;
const BOW_DISTANCE = 1.2; // at arm's length
const PULL_BACK = 0.13; // how far a full pull brings the arrow towards you
const ARROW_LENGTH = TIP_DISTANCE - NOCK_DISTANCE;
const FLIGHT_SECONDS = 1.7;
const PIERCE_SECONDS = 0.4; // sparks fly as the arrow passes through the bullseye
const BULLSEYE_SECONDS = 0.35; // from the hit until the camera follows it
const DIVE_SECONDS = 0.75; // the camera going through the hole

// [sideways position, distance]. The middle is left clear for the shot.
const TREES = [
  // Forest behind the target
  [-6, 19], [-3.1, 19], [1.7, 19], [4.4, 19], [7.5, 18.5],
  [-4.6, 17], [-1.8, 17], [3, 17], [6, 17], [-8, 16.5],
  [-3, 15.5], [1.5, 15.5], [4.6, 15.3], [-1.3, 15],
  // Either side of the path
  [-3.2, 13], [2.6, 13], [5.5, 13], [-7, 12.5], [9, 12], [-11, 12],
  [-2.1, 10], [3.6, 10], [-5, 9.5], [7, 9], [-9, 9],
  [1.9, 7.5], [-3.4, 7], [5.2, 7], [-6.6, 6.5],
  [-1.7, 5.2], [3.3, 5], [-4.6, 4.8], [1.7, 4.2], [5, 4.2],
];

// Extra trees lining the path on narrow screens
const PATH_TREES = [
  [-0.95, 12.3], [1, 11.4], [-1.05, 10.9], [0.95, 9.6], [-0.95, 8.6],
  [1.05, 8.2], [-1, 6.1], [0.95, 6], [-1.1, 3.6], [1.1, 3.1],
];

// Extra trees that fill the space either side on wide screens
const WIDE_TREES = [
  [-1.45, 11.6], [1.5, 11.2], [-3.4, 11.3], [4.6, 11], [-1.5, 8.6], [1.45, 9],
  [-6.2, 10.8], [6.4, 10.6], [-2.7, 8.2], [3, 8.4], [-4.4, 7.9], [4.3, 7.6],
  [-1.5, 6.7], [1.5, 5.9], [-2.6, 5.9], [2.5, 6.4], [-1.5, 3.9], [1.55, 3.2], [-2.9, 3.6], [3, 3.5],
];

// The finale's forest on wide screens: [across, height of the treetop], as shares of
// the screen. Tall at the sides and low in the middle, to leave space for the words.
const FINALE_TREES = [
  [0.27, 0.87], [0.33, 0.85], [0.39, 0.88], [0.45, 0.89], [0.51, 0.9], [0.57, 0.89], [0.63, 0.87], [0.69, 0.86], [0.75, 0.84],
  [0.04, 0.8], [0.14, 0.81], [0.22, 0.82], [0.79, 0.81], [0.87, 0.8], [0.96, 0.81],
  [0.09, 0.7], [0.18, 0.74], [0.83, 0.73], [0.92, 0.69],
  [0.015, 0.6], [0.985, 0.61],
];

// The same for phones, where the snow starts just above the buttons so they don't cover
// the trees. Here the treetop's height is a share of the way down to the snow.
const PHONE_FINALE_TREES = [
  [0.5, 0.95], [0.4, 0.94], [0.61, 0.935], [0.3, 0.915], [0.71, 0.91],
  [0.2, 0.87], [0.81, 0.865], [0.07, 0.79], [0.94, 0.78],
];
const PHONE_SNOW_HEIGHT = 150; // pixels from the bottom: a bit above the button bar. Bigger = higher trees

// Turns those shares into places in the scene
function getFinaleTrees({ width, height, focal, treeScale, targetHeight, wide }, camera) {
  return (wide ? FINALE_TREES : PHONE_FINALE_TREES).map(([across, top]) => {
    const topY = top * (wide ? height : camera.horizon);
    const away = ((2.3 * treeScale - targetHeight) * focal) / (camera.horizon - topY);
    return [((across - 0.5) * width * away) / focal, camera.z + away];
  }).sort((a, b) => b[1] - a[1]);
}

// Phones see a thin slice of the scene, so the forest moves in towards the path
function getTrees(width, focal) {
  const view = width / 2 / focal; // how much fits either side of the path
  const spread = Math.min(1, Math.max(0.5, view / 0.9));
  if (spread === 1) {
    return { trees: [...TREES, ...WIDE_TREES].sort((a, b) => b[1] - a[1]), treeScale: 1.2, wide: true };
  }

  const squeezed = TREES.map(([x, distance]) => {
    const closest = distance > TARGET_DISTANCE ? 0 : 0.85; // keep the path clear
    return [Math.sign(x) * Math.max(closest, Math.abs(x) * spread), distance];
  });
  const extra = spread < 0.8 ? PATH_TREES : [];
  return {
    trees: [...squeezed, ...extra].sort((a, b) => b[1] - a[1]), // far to near
    treeScale: mix(0.6, 1, spread),
  };
}

const BUMPS = Array.from({ length: 80 }, () => [random(-6, 6), random(1, 13.5)]);

const stage = document.getElementById("stage");
const range = document.getElementById("range");
const sceneCanvas = document.getElementById("scene");
let scene = sceneCanvas.getContext("2d"); // "let", so the arrow can also be drawn on the writing canvas

const mix = (a, b, amount) => a + (b - a) * amount;
const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => clamp01(value) ** 2 * (3 - 2 * clamp01(value));

// ready -> pulling -> flying -> hit -> finale
const shot = {
  phase: "ready",
  aim: { x: 0, y: 0 }, // how far off target the bow points; 0, 0 is dead center
  aligned: false,
  touched: false,
  settling: false, // gliding onto the exact center after a good aim
  byButton: false, // the Launch button is doing the pulling
  held: 0, // seconds at full pull
  pull: 0, // how far the string is drawn back, 0 to 1
  progress: 0, // how much of the flight time has passed, 0 to 1
  sinceHit: 0, // seconds
  finaleTime: 0, // seconds
  sparkles: [],
};

const hasLanded = () => shot.phase === "hit" || shot.phase === "finale";

// Flies at full speed for the first part, then slows down smoothly towards the target
const SLOWS_FROM = 0.45; // share of the flight at full speed
const END_SPEED = 0.3; // speed at the target, where 1 = full speed
const slowing = (progress) => clamp01((progress - SLOWS_FROM) / (1 - SLOWS_FROM));
const speedAt = (progress) => mix(1, END_SPEED, smooth(slowing(progress)));

// Share of the distance covered: the speed above, added up over time
const covered = (progress) => {
  const time = slowing(progress);
  return progress - (1 - END_SPEED) * (1 - SLOWS_FROM) * (time ** 3 - time ** 4 / 2);
};
const travelAt = (progress) => covered(progress) / covered(1);

// Measures the screen and places everything for the moment before launch
const measureStage = () => ({
  width: stage.clientWidth, height: stage.clientHeight,
  w: range.offsetWidth, h: range.offsetHeight, top: range.offsetTop,
});

// "box" is the screen, or the Story picture
function getLayout(box = measureStage()) {
  const { width, height, w, h, top } = box;
  const centerX = width / 2;
  const horizon = top + h * 0.41; // leaves room above for the upright bow
  const focal = height - horizon; // how strongly things grow as they get closer

  const farSize = focal / TARGET_DISTANCE;
  const radius = Math.max(13, Math.min(30, Math.min(w, h) * 0.062));
  const target = { x: centerX, y: horizon + farSize - radius * 1.7 };

  const aimRange = Math.min(w * 0.4, h * 0.6, 300); // pixels for an aim of 1

  // You look along the arrow from right behind it. The bow, the arrow and the spot you
  // aim at share one upright line, and move together.
  const getAim = () => ({ x: target.x + shot.aim.x * aimRange, y: target.y + shot.aim.y * aimRange });
  const getNock = () => ({
    x: getAim().x,
    y: mix(target.y, top + h, mix(0.44, 0.63, shot.pull)) + shot.aim.y * aimRange * 0.7,
  });
  const ringSize = radius * 2.1; // the bow's golden sight ring, around the spot you aim at

  return {
    ...getTrees(width, focal),
    width, height, centerX, horizon, focal, target, radius, aimRange, getAim, getNock, ringSize,
    bowSize: Math.min(w * 0.44, h * 0.6, 300), // sets the size of the hands, arrow and glow
    // The length of each bow arm, leaving room for the text at the top
    bowReach: Math.min(300, (horizon - top) / 1.24 - (horizon - target.y + ringSize)),
    targetRadius: radius / farSize, // in scene units, where 1 = your eye height
    targetHeight: (radius * 1.7) / farSize,
    // How close the camera ends up, so the target nicely fills any screen
    endDistance: (focal * radius) / farSize / Math.min(width * 0.48, height * 0.27),
  };
}

// Where the arrow is in the scene, from your hand to the bullseye
function getArrow(layout, progress = shot.progress) {
  const { centerX, horizon, focal, targetHeight, radius } = layout;
  const back = shot.pull * PULL_BACK;
  const toScene = (point, distance) => ({
    x: ((point.x - centerX) * distance) / focal,
    y: 1 - ((point.y - horizon) * distance) / focal,
  });
  const aim = layout.getAim();
  const startNock = toScene(layout.getNock(), NOCK_DISTANCE - back);
  const startTip = toScene({ x: aim.x, y: aim.y + radius * 1.2 }, TIP_DISTANCE - back);

  // A dead straight line from the bow to the bullseye
  const travel = travelAt(progress);
  const tipZ = mix(TIP_DISTANCE - back, TARGET_DISTANCE, travel);
  return {
    tip: {
      x: mix(startTip.x, 0, travel),
      y: mix(startTip.y, targetHeight, travel),
      z: tipZ,
    },
    nock: {
      x: mix(startNock.x, 0, travel),
      y: mix(startNock.y, targetHeight - 0.2, travel),
      z: tipZ - ARROW_LENGTH,
    },
  };
}

// How far the bullseye has opened up for the arrow, then how far we've followed it
const getOpening = () => (hasLanded() ? 1 : smooth((shot.progress - 0.64) / 0.27)); // the bullseye, 0 = shut
const getDive = () => smooth(shot.finaleTime / DIVE_SECONDS);

// The camera flies just behind the arrow
function getCamera(layout, arrow, view, progress = shot.progress) {
  const { centerX, focal, endDistance } = layout;
  let gap = mix(NOCK_DISTANCE - shot.pull * PULL_BACK, 0.55, smooth(progress / 0.25));
  gap = mix(gap, endDistance - ARROW_LENGTH, smooth((progress - 0.55) / 0.45));

  let z = arrow.nock.z - gap;
  // Your eye stays just above the arrow, so you see it run into the bullseye.
  // The horizon moves along with it, which keeps the target in the same place.
  const above = 0.24 * (1 - getDive()) ** 3;
  const y = mix(1, layout.targetHeight + (view === "sky" ? 0 : above), smooth(progress));

  if (view !== "sky" && shot.phase === "finale") {
    // Follow the arrow through the bullseye, speeding up smoothly
    z = TARGET_DISTANCE - endDistance * (0.03 / endDistance) ** getDive();
  }

  let horizon = mix(layout.horizon, layout.height * 0.42 - (above * focal) / (TARGET_DISTANCE - z), smooth(progress));

  if (view === "sky") {
    // Beyond the target: open sky, with the treetops along the bottom
    const treeHeight = ((2.3 * layout.treeScale - layout.targetHeight) * focal) / (endDistance + 1);
    horizon = layout.wide
      ? Math.max(layout.height * 0.97, layout.height * 0.7 + treeHeight)
      : layout.height - PHONE_SNOW_HEIGHT;
  }

  // Perspective: dividing by distance makes far things small and near the horizon
  const project = (pointX, pointY, pointZ) => {
    const size = focal / (pointZ - z);
    return { x: centerX + pointX * size, y: horizon + (y - pointY) * size, size };
  };
  return { z, horizon, project };
}

// ---------- Light from the glowing arrowhead ----------

let LIGHT_COLOR = "255 168 66"; // extra orange, because the snow adds blue

function getLight(arrow) {
  let power = 0;
  // A hint of light once it's lined up, growing as the string is pulled back
  if ((shot.phase === "ready" && shot.aligned) || shot.phase === "pulling") power = mix(0.25, 1, shot.pull);
  if (shot.phase === "flying") power = 1;
  if (hasLanded()) power = mix(1.1, 0.6, smooth(shot.sinceHit / 0.6));

  // The rest of the night gets darker in flight, so the light stands out
  const dim = hasLanded() ? 1 : smooth(shot.progress / 0.15);
  return { x: arrow.tip.x, z: arrow.tip.z, power, dim };
}

// How brightly the arrow lights a spot on the ground: strong nearby, soon fading
function lightAt(light, x, z) {
  const squared = (x - light.x) ** 2 + (z - light.z) ** 2;
  return Math.min(1, (light.power * light.dim * 2) / (1 + squared * 0.13));
}

function drawGlow(x, y, radius, strength, flatten = 1, color = LIGHT_COLOR) {
  const glow = scene.createRadialGradient(0, 0, 0, 0, 0, radius);
  glow.addColorStop(0, `rgb(${color} / ${strength})`);
  glow.addColorStop(0.35, `rgb(${color} / ${strength * 0.4})`);
  glow.addColorStop(1, `rgb(${color} / 0)`);
  scene.save();
  scene.globalCompositeOperation = "lighter"; // adds light instead of paint
  scene.translate(x, y);
  scene.scale(1, flatten);
  scene.fillStyle = glow;
  scene.beginPath();
  scene.arc(0, 0, radius, 0, Math.PI * 2);
  scene.fill();
  scene.restore();
}

// Each tree's shadow points away from the arrow, so shadows swing as it passes
function drawTreeShadow(x, z, light, camera) {
  const strength = lightAt(light, x, z);
  if (strength < 0.03) return;
  const distance = Math.hypot(x - light.x, z - light.z) || 1;
  const awayX = (x - light.x) / distance;
  const awayZ = (z - light.z) / distance;
  const nearest = camera.z + 0.3;
  const corner = (side, reach) => camera.project(
    x + awayX * reach - awayZ * side,
    0,
    Math.max(nearest, z + awayZ * reach + awayX * side),
  );
  const points = [corner(-0.12, 0), corner(-0.45, 2.4), corner(0.45, 2.4), corner(0.12, 0)];
  scene.fillStyle = `rgb(${tint("6 12 32")} / ${strength * 0.6})`;
  scene.beginPath();
  for (const point of points) scene.lineTo(point.x, point.y);
  scene.fill();
}

function drawGround({ width, height, centerX }, camera, light) {
  const { horizon } = camera;

  // Warm glow in the sky, growing as the arrow nears the target
  if (light.dim > 0) {
    const strength = 0.4 * Math.min(1, light.power) * light.dim * mix(0.5, 1, shot.progress);
    drawGlow(centerX, horizon, Math.max(width * 0.7, height * 0.45), strength, 0.6);
  }

  // Faraway mountains
  const glow = Math.min(1, light.power) * light.dim;
  scene.fillStyle = mixTones("26 43 85", "92 66 92", glow);
  scene.beginPath();
  scene.moveTo(0, horizon);
  const peaks = [0.5, 0.95, 0.4, 0.7, 0.3, 0.6, 1, 0.45, 0.8];
  peaks.forEach((peak, i) => {
    scene.lineTo((width * i) / (peaks.length - 1), horizon - peak * height * 0.07);
  });
  scene.lineTo(width, horizon);
  scene.fill();

  // Snowy field
  const snow = scene.createLinearGradient(0, horizon, 0, height);
  snow.addColorStop(0, tint("#6F96C0"));
  snow.addColorStop(0.25, tint("#3F6192"));
  snow.addColorStop(1, tint("#1B2D58"));
  scene.fillStyle = snow;
  scene.fillRect(0, horizon - 1, width, height - horizon + 1);

  scene.fillStyle = `rgb(${tint("8 16 42")} / ${light.dim * 0.35})`;
  scene.fillRect(0, horizon, width, height);

  // Pool of light on the snow, moving along under the arrow
  if (light.dim > 0) {
    const pool = camera.project(light.x, 0, light.z);
    scene.save();
    scene.beginPath();
    scene.rect(0, horizon, width, height);
    scene.clip();
    drawGlow(pool.x, pool.y, Math.min(pool.size * 4.5, Math.max(width, height) * 1.3), 0.85 * light.power * light.dim, 0.36);
    scene.restore();
  }

  // A path that narrows towards the target
  const near = camera.project(0.42, 0, camera.z + 0.3);
  const far = camera.project(0.42, 0, TARGET_DISTANCE);
  scene.fillStyle = `rgb(${tint("245 249 255")} / 0.1)`;
  scene.beginPath();
  scene.moveTo(2 * centerX - near.x, near.y);
  scene.lineTo(2 * centerX - far.x, far.y);
  scene.lineTo(far.x, far.y);
  scene.lineTo(near.x, near.y);
  scene.fill();

  // Little snow bumps: they rush past and make the flight feel fast
  for (const [x, distance] of BUMPS) {
    if (distance - camera.z < 0.3) continue; // already behind us
    const lit = lightAt(light, x, distance);
    scene.fillStyle = mixTones("245 249 255", "255 226 170", lit, mix(0.2, 0.75, lit));
    const bump = camera.project(x, 0, distance);
    scene.beginPath();
    scene.ellipse(bump.x, bump.y, bump.size * 0.12, bump.size * 0.02, 0, 0, Math.PI * 2);
    scene.fill();
  }
}

// lit: 0 to 1. side: which side faces the arrow, -1 left or 1 right.
function drawTree({ x, y, size }, distance, { lit, side, dim, bulbs, seed }) {
  const treeHeight = size * 2.3;
  const treeWidth = size * 1.05;
  const layers = 3;

  // Trees fade towards the misty blue of the field as they get further away
  const haze = Math.min(distance / TARGET_DISTANCE, 1) * 0.5;
  const dark = 1 - dim * 0.4;
  const shade = (color, mist, warm, amount) => mix(mix(color, mist, haze) * dark, warm, amount);
  const mist = getTones("70 104 156");
  const warm = getTones("255 178 84");
  const fade = (color, amount) =>
    `rgb(${getTones(color).map((tone, i) => shade(tone, mist[i], warm[i], amount)).join(" ")})`;

  for (let i = 0; i < layers; i++) {
    const layerWidth = treeWidth * (1 - i * 0.25);
    const base = y - treeHeight * (0.08 + i * 0.27);
    const peak = base - treeHeight * 0.4;

    scene.fillStyle = fade("20 37 80", lit * 0.28);
    scene.beginPath();
    scene.moveTo(x, peak);
    scene.lineTo(x + layerWidth / 2, base);
    scene.lineTo(x - layerWidth / 2, base);
    scene.fill();

    // Moonlight down one side, so trees stand out before the arrow lights them
    scene.fillStyle = fade("58 98 158", lit * 0.28);
    scene.beginPath();
    scene.moveTo(x, peak);
    scene.lineTo(x + layerWidth / 2, base);
    scene.lineTo(x + layerWidth * 0.1, base);
    scene.fill();

    // The side facing the arrow catches its light
    if (lit > 0.02) {
      scene.fillStyle = fade("20 37 80", lit * 0.8);
      scene.beginPath();
      scene.moveTo(x, peak);
      scene.lineTo(x + (side * layerWidth) / 2, base);
      scene.lineTo(x + side * layerWidth * 0.08, base);
      scene.fill();
    }

    // Snow resting on each layer
    scene.fillStyle = fade("225 238 250", lit * 0.6);
    scene.beginPath();
    scene.moveTo(x, peak);
    scene.lineTo(x + layerWidth * 0.2, mix(peak, base, 0.4));
    scene.lineTo(x + layerWidth * 0.05, mix(peak, base, 0.32));
    scene.lineTo(x - layerWidth * 0.08, mix(peak, base, 0.45));
    scene.lineTo(x - layerWidth * 0.2, mix(peak, base, 0.4));
    scene.fill();
  }
  scene.fillStyle = tint("#0E1A3A");
  scene.fillRect(x - treeWidth * 0.05, y - treeHeight * 0.08, treeWidth * 0.1, treeHeight * 0.08);
  if (bulbs > 0) drawTreeLights(x, y, treeWidth, treeHeight, bulbs, seed);
}

// [sideways, height] of each bulb, as a share of the tree's size
const BULBS = [
  [-0.36, 0.13], [-0.12, 0.17], [0.14, 0.13], [0.35, 0.17],
  [-0.24, 0.4], [0.02, 0.43], [0.25, 0.39],
  [-0.12, 0.66], [0.12, 0.69], [0.18, 0.56], [-0.02, 0.77], [0.03, 0.88],
];
let BULB_COLORS = [GOLD, SPARKLE_COLOR, SNOW_COLOR];

// Festive lights that switch on as the arrow gets close, and stay on
// Each bulb flickers at its own pace. Slow waves, so nothing strobes.
function flicker(seed) {
  if (reducedMotion.matches) return 1;
  const time = performance.now() / 1000;
  const wave = Math.sin(time * (3 + (Math.abs(seed) % 3)) + seed * 5) + 0.6 * Math.sin(time * 7.3 + seed * 11);
  return mix(0.25, 1, smooth(0.5 + wave / 2.4));
}

function drawTreeLights(x, y, treeWidth, treeHeight, bulbs, seed) {
  const size = Math.max(0.9, Math.min(treeWidth * 0.032, 7)) * bulbs;
  BULBS.forEach(([across, up], i) => {
    const bulbX = x + across * treeWidth;
    const bulbY = y - up * treeHeight;
    scene.fillStyle = BULB_COLORS[i % BULB_COLORS.length];
    const glow = bulbs * flicker(seed + i * 1.7);
    scene.globalAlpha = 0.34 * glow; // soft halo
    scene.beginPath();
    scene.arc(bulbX, bulbY, size * mix(2, 3.2, glow), 0, Math.PI * 2);
    scene.fill();
    scene.globalAlpha = glow;
    scene.beginPath();
    scene.arc(bulbX, bulbY, size, 0, Math.PI * 2);
    scene.fill();
  });

  scene.fillStyle = GOLD; // star on top
  scene.globalAlpha = bulbs * mix(0.75, 1, flicker(seed));
  drawSparkle(scene, x, y - treeHeight * 1.02, size * 5);
  scene.globalAlpha = 1;
}

function drawTarget({ x, y, radius, footY }) {
  // A warm glow helps you spot it
  const glow = scene.createRadialGradient(x, y, radius * 0.9, x, y, radius * 2.6);
  glow.addColorStop(0, `rgb(${tint("255 209 102")} / 0.4)`);
  glow.addColorStop(1, `rgb(${tint("255 209 102")} / 0)`);
  scene.fillStyle = glow;
  scene.beginPath();
  scene.arc(x, y, radius * 2.6, 0, Math.PI * 2);
  scene.fill();

  // Wooden legs
  scene.strokeStyle = tint("#0E1A3A");
  scene.lineWidth = Math.max(2, radius * 0.14);
  scene.beginPath();
  scene.moveTo(x, y);
  scene.lineTo(x - radius * 0.8, footY);
  scene.moveTo(x, y);
  scene.lineTo(x + radius * 0.8, footY);
  scene.stroke();

  const rings = [
    [1, SNOW_COLOR],
    [0.8, SPARKLE_COLOR],
    [0.6, NAVY],
    [0.42, SNOW_COLOR],
    [0.26, GOLD],
  ];

  for (const [size, color] of rings) {
    scene.fillStyle = color;
    scene.beginPath();
    scene.arc(x, y, radius * size, 0, Math.PI * 2);
    scene.fill();
  }
}

// A ring shows exactly where the bow is pointing
function drawAimRing({ getAim, radius }) {
  const color = STATUS_COLORS[getCloseness()];
  const { x, y } = getAim();
  const size = radius * 1.35;
  scene.strokeStyle = color;
  scene.lineWidth = shot.aligned ? 3.5 : 2.5;
  scene.beginPath();
  scene.arc(x, y, size, 0, Math.PI * 2);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    scene.moveTo(x + dx * size * 0.75, y + dy * size * 0.75);
    scene.lineTo(x + dx * size * 1.3, y + dy * size * 1.3);
  }
  scene.stroke();
}

// A sleeve that starts off-screen and ends in a mitten
function drawArm(from, hand, size) {
  const angle = Math.atan2(hand.y - from.y, hand.x - from.x);
  const length = Math.hypot(hand.x - from.x, hand.y - from.y);

  scene.save();
  scene.translate(hand.x, hand.y);
  scene.rotate(angle);

  scene.fillStyle = tint("#24407A"); // sleeve, wider near you
  scene.beginPath();
  scene.moveTo(-size * 0.9, -size * 0.55);
  scene.lineTo(-length, -size * 1.15);
  scene.lineTo(-length, size * 1.15);
  scene.lineTo(-size * 0.9, size * 0.55);
  scene.fill();

  scene.fillStyle = SPARKLE_COLOR; // mitten
  scene.beginPath();
  scene.roundRect(-size * 0.95, -size * 0.56, size * 1.5, size * 1.12, size * 0.5);
  scene.fill();

  scene.fillStyle = SNOW_COLOR; // fluffy cuff
  scene.beginPath();
  scene.roundRect(-size * 1.3, -size * 0.72, size * 0.5, size * 1.44, size * 0.25);
  scene.fill();
  scene.restore();
}

// The bow is held straight up in front of you. Its middle is a golden ring that you look
// through, and the arrow runs through its center. It's worked out in 3D, because its
// ends bend back towards you and so look bigger.
function getBow(layout, camera) {
  const { horizon, focal, ringSize, bowReach, bowSize } = layout;
  const ring = { ...layout.getAim(), size: ringSize };
  // "out" goes from the ring, 0, to the tips: 1 is the top one and -1 the bottom one
  const at = (out, side = Math.sign(out)) => {
    const y = ring.y - side * ringSize - out * bowReach * (1 - 0.16 * shot.pull * out * out); // the tips bend in
    const bend = 0.12 * Math.abs(out) ** 1.7 + (0.03 + 0.1 * shot.pull) * out * out;
    const spot = camera.project(0, 1 - ((y - horizon) * BOW_DISTANCE) / focal, BOW_DISTANCE - bend);
    return { ...spot, x: ring.x };
  };
  const scale = (Math.min(bowSize, bowReach * 1.25) * 1.4 * BOW_DISTANCE) / focal; // how thick everything is
  return { at, ring, tips: [at(-1), at(1)], grip: at(-0.001), reach: scale };
}

// The bow and arrow share the scene's colors: the trees' night blue, snow, ice,
// gold and fairy lights. "charge" (0 to 1) is how much energy they have gathered.
let NIGHT = "#1B3270";
let OUTLINE = "#0A1230";
let HOT = "#FFF6DC"; // what everything brightens towards

// Mixes two colors, such as #0B1530 and #FFD166
function blend(from, to, amount) {
  const part = (color, start) => parseInt(color.slice(start, start + 2), 16);
  const parts = [1, 3, 5].map((start) => Math.round(mix(part(from, start), part(to, start), amount)));
  return `#${parts.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

// A fairy light, like the ones on the trees
function drawBulb(x, y, radius, color, charge, seed) {
  const glow = Math.max(charge, flicker(seed) * 0.8);
  scene.fillStyle = color;
  scene.globalAlpha = mix(0.22, 0.42, charge) * glow;
  scene.beginPath();
  scene.arc(x, y, radius * mix(2.2, 3.4, charge), 0, Math.PI * 2);
  scene.fill();
  scene.globalAlpha = 1;
  scene.fillStyle = blend(color, HOT, charge * 0.6);
  scene.beginPath();
  scene.arc(x, y, radius, 0, Math.PI * 2);
  scene.fill();
}

function drawShape(points) {
  scene.beginPath();
  for (const [x, y] of points) scene.lineTo(x, y);
  scene.closePath();
  scene.fill();
  scene.stroke();
}

function drawLine(points, color, thickness) {
  scene.strokeStyle = color;
  scene.lineWidth = thickness;
  scene.beginPath();
  for (const [x, y] of points) scene.lineTo(x, y);
  scene.stroke();
}

// One curved arm of the bow, from the grip out to a curled tip
function drawLimb({ at, reach }, side, charge) {
  // The middle line of the arm on screen, with the direction across it
  const steps = 32;
  const spine = Array.from({ length: steps + 1 }, (_, i) => at((side * i) / steps, side));
  const across = spine.map((_, i) => {
    const from = spine[Math.max(0, i - 1)];
    const to = spine[Math.min(steps, i + 1)];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const flip = to.y > from.y ? 1 : -1; // always points to the right
    return { x: ((to.y - from.y) / length) * flip, y: (-(to.x - from.x) / length) * flip };
  });
  // "out" is how far along the arm, "up" is how far above its middle line.
  // Sizes are shares of the bow, and grow as the arm comes closer to you.
  const place = (out, up) => {
    const spot = clamp01(out) * steps;
    const i = Math.min(steps - 1, Math.floor(spot));
    const part = spot - i;
    const size = mix(spine[i].size, spine[i + 1].size, part) * reach * up;
    return [
      mix(spine[i].x, spine[i + 1].x, part) + mix(across[i].x, across[i + 1].x, part) * size,
      mix(spine[i].y, spine[i + 1].y, part) + mix(across[i].y, across[i + 1].y, part) * size,
    ];
  };
  const half = (out) => mix(0.034, 0.046, smooth(out / 0.35)) * mix(1, 0.4, smooth((out - 0.4) / 0.6));
  // A line that follows the arm. "level" goes from -1, the bottom edge, to 1, the top edge
  const along = (from, to, level) => Array.from({ length: 21 }, (_, i) => {
    const out = mix(from, to, i / 20);
    return place(out, half(out) * level);
  });
  const unit = spine[steps >> 1].size * reach; // half the bow's length in pixels
  const line = (points, color, thickness) => drawLine(points, color, thickness * unit);

  // Both edges of the arm, then the curl at its tip
  const edges = [[], []];
  for (let i = 0; i <= steps; i++) {
    edges[0].push(place(i / steps, half(i / steps)));
    edges[1].unshift(place(i / steps, -half(i / steps)));
  }
  const tip = spine[steps];
  const tipUnit = tip.size * reach * 0.75;
  const up = across[steps];
  const before = spine[steps - 1];
  const stretch = Math.hypot(tip.x - before.x, tip.y - before.y);
  const ahead = { x: (tip.x - before.x) / stretch, y: (tip.y - before.y) / stretch };
  const curl = [[], []];
  for (let i = 0; i <= 22; i++) {
    const turn = Math.PI * (0.5 - (i / 22) * 1.75);
    const radius = mix(0.075, 0.035, i / 22);
    const width = mix(0.024, 0.011, i / 22);
    const spot = (r) => {
      const [forward, high] = [Math.cos(turn) * r * tipUnit, (0.075 - Math.sin(turn) * r) * tipUnit];
      return [tip.x + ahead.x * forward + up.x * high, tip.y + ahead.y * forward + up.y * high];
    };
    curl[0].push(spot(radius - width));
    curl[1].unshift(spot(radius + width));
  }

  // Solid accent color, deep at the grip and bright at the curled tip, to stand out from the night
  const wood = scene.createLinearGradient(spine[0].x, spine[0].y, tip.x, tip.y);
  wood.addColorStop(0, blend(tint("#A86E1C"), GOLD, charge * 0.6));
  wood.addColorStop(0.72, blend(tint("#E3A63F"), GOLD, charge * 0.8));
  wood.addColorStop(0.9, blend(GOLD, HOT, charge * 0.5));
  wood.addColorStop(1, blend(GOLD, HOT, charge * 0.5));
  scene.strokeStyle = OUTLINE;
  scene.lineWidth = 0.01 * unit;
  scene.fillStyle = wood;
  drawShape([...edges[0], ...curl[0], ...curl[1], ...edges[1]]);

  // A bright edge along the top, and a dark inlay below
  scene.lineCap = "round";
  line(along(0.1, 0.8, 0.42), blend(tint("#FFE9B0"), HOT, charge), 0.016);
  line(along(0.12, 0.82, -0.62), tint("#6B430E"), 0.011);

  // Snow resting on top, melting into soft bumps like on the branches
  const snow = along(0.13, 0.78, 1.25);
  for (let i = 0; i <= 40; i++) {
    const out = mix(0.78, 0.13, i / 40);
    const drip = 0.012 + 0.02 * Math.abs(Math.sin((i / 40) * Math.PI * 5));
    const fade = Math.min(1, i / 4, (40 - i) / 4);
    snow.push(place(out, half(out) * 1.1 - drip * fade));
  }
  scene.fillStyle = blend(SNOW_COLOR, tint("#FFE3A0"), charge * 0.7); // catches the golden light
  scene.strokeStyle = blend(tint("#A9C6EC"), tint("#D79A3C"), charge);
  scene.lineWidth = 0.006 * unit;
  drawShape(snow);

  // Gold ribbon wound near the tip
  for (const out of [0.8, 0.84, 0.88]) {
    line([place(out + 0.012, half(out)), place(out - 0.012, -half(out))], SNOW_COLOR, 0.011);
  }

  // Fairy lights hanging along the lower edge
  const wire = [];
  for (let i = 0; i <= 32; i++) {
    const out = mix(0.16, 0.8, i / 32);
    wire.push(place(out, -half(out) - 0.022 * Math.abs(Math.sin((i / 32) * Math.PI * 4))));
  }
  line(wire, OUTLINE, 0.007);
  [0.16, 0.32, 0.48, 0.64, 0.8].forEach((out, i) => {
    drawBulb(...place(out, -half(out) - 0.012), 0.017 * unit, BULB_COLORS[i % 3], charge, side * 9 + i * 1.7);
  });

  // Energy running from the tip down to the arrow, reaching further with the pull
  if (charge <= 0.02) return;
  const energy = along(1 - charge * 0.98, 1, 0);
  scene.save();
  scene.globalCompositeOperation = "lighter";
  line(energy, `rgb(${LIGHT_COLOR} / ${0.2 * charge})`, 0.13);
  line(energy, `rgb(${tint("255 200 90")} / ${0.32 * charge})`, 0.05);
  scene.setLineDash([0.06 * unit, 0.13 * unit]);
  scene.lineDashOffset = getChargeTime() * 0.9 * unit; // bright pulses flowing inwards
  line(energy, `rgb(${tint("255 250 230")} / ${0.95 * charge})`, 0.02);
  scene.restore();
}

// Gold plate with a snowflake in the middle, where the arrow rests
function drawGrip(charge) {
  scene.strokeStyle = OUTLINE;
  scene.lineWidth = 0.012;
  scene.fillStyle = blend(GOLD, HOT, charge * 0.6);
  scene.beginPath();
  scene.moveTo(-0.15, -0.1);
  scene.quadraticCurveTo(0, -0.05, 0.15, -0.1);
  scene.quadraticCurveTo(0.1, 0, 0.15, 0.09);
  scene.quadraticCurveTo(0, 0.05, -0.15, 0.09);
  scene.quadraticCurveTo(-0.1, 0, -0.15, -0.1);
  scene.fill();
  scene.stroke();
  for (const x of [-0.088, 0.088]) {
    for (let i = 0; i < 3; i++) {
      const turn = (i / 3) * Math.PI + Math.PI / 6;
      const [dx, dy] = [Math.cos(turn) * 0.036, Math.sin(turn) * 0.036];
      drawLine([[x - dx, -0.004 - dy], [x + dx, -0.004 + dy]], blend(NIGHT, tint("#FFFFFF"), charge), 0.012);
    }
  }
}

// The string loops around the arrow's golden end. Pulling it back brings that loop
// towards you, so it opens up, drops lower and gets thicker, with light racing along it.
// After release it snaps straight and hums. "open" is half the loop's width.
function drawString({ ring, tips: [bottom, top] }, hold, open, charge) {
  const { x } = ring;
  const thin = 1.6;
  const thick = mix(2.2, 6, charge);
  const sides = open < 0.5 ? [1] : [-1, 1];
  // From a bow tip to the side of the loop, widening as it gets closer to you
  const strand = (tip, side, extra, color, alpha) => {
    const end = { x: hold.x + side * open, y: hold.y };
    const [a, b] = [thin / 2 + extra * 0.4, thick / 2 + extra];
    scene.fillStyle = color;
    scene.globalAlpha = alpha;
    scene.beginPath();
    scene.moveTo(x - a, tip.y);
    scene.lineTo(x + a, tip.y);
    scene.lineTo(end.x + b, end.y);
    scene.lineTo(end.x - b, end.y);
    scene.fill();
  };
  const loop = (width, color, alpha) => {
    if (open < 0.5) return;
    scene.globalAlpha = alpha;
    scene.strokeStyle = color;
    scene.lineWidth = width;
    scene.beginPath();
    scene.arc(hold.x, hold.y, open, 0, Math.PI);
    scene.stroke();
  };
  const color = blend(SNOW_COLOR, tint("#FFFBEB"), charge);
  const layers = [
    [9 * charge, GOLD, 0.16 * charge], [4 * charge, GOLD, 0.35 * charge],
    [1.2, OUTLINE, 0.7], [0, color, 1],
  ];

  scene.save();
  for (const [extra, paint, alpha] of layers) {
    if (alpha <= 0) continue;
    for (const side of sides) {
      strand(bottom, side, extra, paint, alpha);
      // Fainter inside the sight ring, to keep the target clear
      for (const [inside, strength] of [[false, 1], [true, 0.3]]) {
        scene.save();
        scene.beginPath();
        if (!inside) scene.rect(0, 0, layout.width, layout.height);
        scene.arc(ring.x, ring.y, ring.size, 0, Math.PI * 2);
        scene.clip("evenodd");
        strand(top, side, extra, paint, alpha * strength);
        scene.restore();
      }
    }
    loop(thick + extra * 2, paint, alpha);
  }

  // Sparks of light race from the bow's tips to the arrow
  if (charge > 0.02 && !reducedMotion.matches) {
    scene.globalCompositeOperation = "lighter";
    for (const tip of [top, bottom]) {
      for (const side of sides) {
        for (let i = 0; i < 4; i++) {
          const along = (getChargeTime() * mix(0.8, 1.8, charge) + i / 4) % 1;
          const y = mix(tip.y, hold.y, along);
          if (Math.abs(y - ring.y) < ring.size) continue;
          scene.globalAlpha = charge * Math.sin(along * Math.PI) ** 0.5;
          scene.fillStyle = HOT;
          drawSparkle(scene, x + side * open * along, y, mix(4, 11, along) * mix(0.6, 1, charge));
        }
      }
    }
  }
  scene.restore();
}

function drawBow(bow, charge) {
  const { grip, ring, tips, reach } = bow;
  scene.lineJoin = "round";
  for (const side of [-1, 1]) drawLimb(bow, side, charge);

  // Sight ring. It fills with light from the bottom up, like a power meter.
  const thick = ring.size * 0.17;
  const circle = (color, width, from = 0, to = Math.PI * 2) => {
    scene.strokeStyle = color;
    scene.lineWidth = width;
    scene.beginPath();
    scene.arc(ring.x, ring.y, ring.size, from, to);
    scene.stroke();
  };
  circle(OUTLINE, thick + 3);
  circle(GOLD, thick);
  circle(NIGHT, thick * 0.4);
  if (charge > 0) {
    const [from, to] = [Math.PI * (0.5 - charge), Math.PI * (0.5 + charge)];
    circle(`rgb(${LIGHT_COLOR} / 0.3)`, thick * 3, from, to);
    circle(`rgb(${tint("255 209 102")} / 0.55)`, thick * 1.7, from, to);
    circle(HOT, thick * 0.6, from, to);
  }

  scene.save();
  scene.translate(grip.x, grip.y + grip.size * reach * 0.13);
  scene.rotate(-Math.PI / 2);
  scene.scale(grip.size * reach, grip.size * reach); // from here on, 1 = half the bow's length
  drawGrip(charge);
  scene.restore();
}

// ---------- Energy gathering while the string is pulled back ----------

// Stands still when the device asks for less motion
const getChargeTime = () => (reducedMotion.matches ? 0 : performance.now() / 1000);

// Sparks spiral into the arrow, and rings close in on it
function drawEnergy(x, y, reach, charge) {
  if (charge <= 0.02) return;
  const time = getChargeTime();
  drawGlow(x, y, reach * mix(0.45, 1.1, charge), 0.75 * charge);
  drawGlow(x, y, reach * mix(0.2, 0.42, charge), 0.5 * charge, 1, tint("255 244 214"));
  if (reducedMotion.matches) return;

  scene.save();
  scene.globalCompositeOperation = "lighter";
  for (let i = 0; i < 2; i++) {
    const closing = (time * 1.1 + i / 2) % 1;
    scene.strokeStyle = `rgb(${tint("255 209 102")} / ${0.8 * charge * Math.sin(closing * Math.PI)})`;
    scene.lineWidth = mix(1, 3, closing);
    scene.beginPath();
    scene.arc(x, y, reach * mix(0.75, 0.1, closing), 0, Math.PI * 2);
    scene.stroke();
  }
  const count = Math.round(mix(8, 34, charge));
  for (let i = 0; i < count; i++) {
    const inwards = (time * mix(0.7, 1.4, charge) + i * 0.381) % 1;
    const distance = reach * mix(1.15, 0.05, inwards ** 1.5);
    const angle = i * 2.4 + inwards * 2.2;
    scene.globalAlpha = Math.sin(inwards * Math.PI) * mix(0.4, 1, charge);
    scene.fillStyle = SPARKLE_COLORS[i % SPARKLE_COLORS.length];
    drawSparkle(scene, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, mix(3, 8, (i % 5) / 4) * mix(0.7, 1.2, charge));
  }
  scene.restore();
}

// Wide at the end near you and narrow at the tip, so it points into the distance
// Once it is through the open bullseye, it flies on into the sky behind it.
function drawArrow(layout, arrow, camera, charge) {
  if (shot.phase === "finale") {
    drawArrowInside();
    return;
  }
  const nock = camera.project(arrow.nock.x, arrow.nock.y, arrow.nock.z);
  const tip = camera.project(arrow.tip.x, arrow.tip.y, arrow.tip.z);
  const thickness = (Math.max(6.5, layout.bowSize * 0.055) * NOCK_DISTANCE) / layout.focal;
  const wide = Math.max(2, thickness * nock.size);
  const thin = Math.max(1, thickness * tip.size);

  shot.landing = { nock, tip, wide, thin }; // where it is on screen, for the way in
  if (hasLanded()) drawArrowInside();
  else paintArrow(nock, tip, wide, thin, charge, true);
}

// From the bullseye to where it starts its round through the sky, getting smaller
function drawArrowInside() {
  if (!shot.landing || shot.finaleTime >= LIGHTER_STARTS) return;
  const { nock, tip, wide, thin } = shot.landing;
  const unit = getSkyUnit();
  const amount = clamp01(shot.sinceHit / (BULLSEYE_SECONDS + LIGHTER_STARTS));
  const end = getLighterSpot(0);
  const between = (from, to) => ({ x: mix(from.x, to.x, amount), y: mix(from.y, to.y, amount) });
  const head = between(tip, end);
  drawGlow(head.x, head.y, 90 * unit, 0.6);
  paintArrow(between(nock, { x: end.x, y: end.y + 60 * unit }), head, mix(wide, 4 * unit, amount), mix(thin, 2 * unit, amount), 1, true);
  drawGlow(head.x, head.y, 34 * unit, 0.9, 1, tint("255 244 214"));
}

// The feathers seen from behind: three of them, spread around the arrow's back end
function paintFletching(nock, tip, wide, thin, charge) {
  const reach = Math.min(wide * 6, Math.hypot(tip.x - nock.x, tip.y - nock.y) * 0.55); // never hides the arrowhead
  const ahead = Math.atan2(tip.y - nock.y, tip.x - nock.x);
  // One half of a feather lying along the x axis; side is -1 or 1. "from" and "to" are
  // shares of its length, so stripes can be cut out of it.
  const halfFeather = (side, from, to, color) => {
    const across = (share) => side * wide * (share < 0.7 ? mix(0.55, 1.75, share / 0.7) : mix(1.75, 1.45, (share - 0.7) / 0.3));
    const along = (share) => mix(wide, reach, share);
    const notch = wide * 0.55; // stripes point back to the center like chevrons
    scene.fillStyle = color;
    drawShape([
      [along(from) - (from > 0 ? notch : 0), 0], [along(from), across(from)],
      [along(Math.min(0.7, to)), across(Math.min(0.7, to))], [along(to), across(to)], [along(to) - notch, 0],
    ]);
  };
  const turns = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6];
  const paint = (x, y, size, feather) => {
    for (const turn of turns) {
      scene.save();
      scene.translate(x, y);
      scene.rotate(turn);
      scene.scale(size, size);
      feather();
      scene.restore();
    }
  };
  scene.lineJoin = "round";
  scene.strokeStyle = OUTLINE;
  scene.lineWidth = Math.max(0.6, Math.min(2, wide * 0.15));

  // Their far ends, a little further along the arrow, give them depth
  const deep = blend(tint("#3F6DB4"), GOLD, charge * 0.6);
  paint(nock.x + Math.cos(ahead) * wide * 0.8, nock.y + Math.sin(ahead) * wide * 0.8, 0.94, () => {
    for (const side of [-1, 1]) halfFeather(side, 0, 1, deep);
  });
  const lit = (color) => blend(color, tint("#FFF0B8"), charge * 0.55);
  paint(nock.x, nock.y, 1, () => {
    for (const side of [-1, 1]) {
      halfFeather(side, 0, 1, lit(side < 0 ? SNOW_COLOR : tint("#CFE6FB")));
      halfFeather(side, 0.4, 0.58, lit(SPARKLE_COLOR));
      halfFeather(side, 0.78, 1, lit(side < 0 ? GOLD : tint("#EDB548")));
    }
  });

  // The very center: a golden end with a slot for the string
  const disc = (size, color) => {
    scene.fillStyle = color;
    scene.beginPath();
    scene.arc(nock.x, nock.y, wide * size, 0, Math.PI * 2);
    scene.fill();
  };
  disc(1.45, OUTLINE);
  disc(1.25, blend(GOLD, HOT, charge * 0.6));
  disc(0.8, blend(NIGHT, GOLD, charge * 0.6));
  drawLine([[nock.x, nock.y - wide * 0.75], [nock.x, nock.y + wide * 0.75]], blend(SNOW_COLOR, tint("#FFFFFF"), charge), Math.max(1, wide * 0.28));
}

// Paints an arrow between two points on screen, seen from the side or from behind
function paintArrow(nock, tip, wide, thin, charge, fromBehind = false) {
  const length = Math.hypot(tip.x - nock.x, tip.y - nock.y);
  scene.save();
  scene.translate(nock.x, nock.y);
  scene.rotate(Math.atan2(tip.y - nock.y, tip.x - nock.x));
  // Snowy feathers with ice and gold stripes, swept back
  const shape = (color, points) => {
    scene.fillStyle = color;
    drawShape(points);
  };
  scene.lineJoin = "round";
  scene.strokeStyle = OUTLINE; // outlines keep it clear against the light
  scene.lineWidth = Math.min(1.5, wide * 0.25);
  const stripes = [GOLD, SNOW_COLOR, SPARKLE_COLOR, SNOW_COLOR, SPARKLE_COLOR, GOLD];
  for (const side of fromBehind ? [] : [-1, 1]) {
    stripes.forEach((color, i) => {
      const from = mix(0.03, 0.27, i / 6);
      const to = mix(0.03, 0.27, (i + 1) / 6);
      const reach = (place) => side * wide * mix(3.5, 2.2, place); // narrower at the front
      shape(blend(color, HOT, charge * 0.4), [
        [length * from, 0], [length * (from - 0.07), reach(i / 6)],
        [length * (to - 0.07), reach((i + 1) / 6)], [length * to, 0],
      ]);
    });
  }

  // Snow-white shaft, so it stands out from the bow, with a ribbon in the accent color
  const thickAt = (along) => mix(wide, thin, along) * 0.8;
  const band = (from, to, color, extra, slant = 0) => shape(color, [
    [length * (from + slant), -thickAt(from) * extra], [length * (to + slant), -thickAt(to) * extra],
    [length * to, thickAt(to) * extra], [length * from, thickAt(from) * extra],
  ]);
  band(0, 0.9, OUTLINE, 1.35);
  band(0, 0.9, blend(SNOW_COLOR, HOT, charge), 1);
  for (let along = 0.42; along < 0.72; along += 0.085) {
    band(along, along + 0.03, blend(GOLD, HOT, charge * 0.7), 1, 0.03);
  }
  scene.fillStyle = `rgb(${tint("245 249 255")} / ${mix(0.45, 0.9, charge)})`; // light edge
  scene.beginPath();
  scene.moveTo(length * 0.01, -thickAt(0) * 0.7);
  scene.lineTo(length * 0.88, -thickAt(0.88) * 0.7);
  scene.lineTo(length * 0.88, -thickAt(0.88) * 0.3);
  scene.lineTo(length * 0.01, -thickAt(0) * 0.3);
  scene.fill();
  band(0.29, 0.32, GOLD, 1.35);
  band(0.36, 0.39, SNOW_COLOR, 1.35);

  // Ice crystal head: one bright side, one shaded side and a golden heart
  const wing = thin * 4.6;
  const half = (color, side) => shape(blend(color, HOT, charge * 0.75), [
    [length * 1.06, 0], [length * 0.95, side * wing * 0.62], [length * 0.85, side * wing], [length * 0.76, 0],
  ]);
  half(SNOW_COLOR, -1);
  half(tint("#6FBCEB"), 1);
  shape(blend(GOLD, HOT, charge * 0.8), [
    [length * 0.98, 0], [length * 0.87, -wing * 0.42], [length * 0.82, 0], [length * 0.87, wing * 0.42],
  ]);
  band(0.75, 0.775, GOLD, 1.5);
  scene.restore();
  if (fromBehind) paintFletching(nock, tip, wide, thin, charge);
}

function drawSparkles(camera) {
  for (const sparkle of shot.sparkles) {
    if (sparkle.z - camera.z < 0.15) continue; // behind the camera
    const point = camera.project(sparkle.x, sparkle.y, sparkle.z);
    const left = 1 - sparkle.age / sparkle.life;
    scene.globalAlpha = left;
    scene.fillStyle = sparkle.color;
    drawSparkle(scene, point.x, point.y, Math.min(sparkle.size * point.size, 25) * left);
  }
  scene.globalAlpha = 1;
}

function resizeScene() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  sceneCanvas.width = Math.round(stage.clientWidth * scale);
  sceneCanvas.height = Math.round(stage.clientHeight * scale);
  scene.setTransform(scale, 0, 0, scale, 0, 0);
  scene.lineCap = "round";
  scene.lineJoin = "round";
  layout = getLayout();
  drawScene();
}

// The bullseye opens like a camera shutter just before the arrow arrives, with the
// finale's sky on the other side
function drawHole({ x, y, radius }) {
  const opening = getOpening();
  if (opening === 0) return;
  const size = radius * 0.44 * opening;
  const rim = radius * mix(0.26, 0.5, opening); // the golden blades slide outwards
  const corners = Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 + opening * 1.3;
    return { x: x + Math.cos(turn) * size, y: y + Math.sin(turn) * size, turn };
  });

  scene.fillStyle = GOLD;
  scene.beginPath();
  scene.arc(x, y, rim, 0, Math.PI * 2);
  scene.fill();
  scene.lineWidth = Math.max(1, radius * 0.012);
  scene.strokeStyle = tint("#A8741F");
  scene.stroke();
  scene.beginPath();
  for (const corner of corners) { // the edges of the blades
    scene.moveTo(corner.x, corner.y);
    scene.lineTo(x + Math.cos(corner.turn + 0.75) * rim, y + Math.sin(corner.turn + 0.75) * rim);
  }
  scene.stroke();

  scene.save();
  scene.beginPath();
  for (const corner of corners) scene.lineTo(corner.x, corner.y);
  scene.closePath();
  scene.clip();
  scene.fillStyle = NAVY;
  scene.fillRect(0, 0, layout.width, layout.height);
  if (shot.phase === "finale") drawWorld("sky");
  else drawGlow(x, y, size * 1.1, 0.35, 1, tint("143 216 255")); // starlight from inside
  scene.restore();

  scene.strokeStyle = tint("#FFF4D6"); // glowing edge
  scene.lineWidth = Math.max(1.5, size * 0.05);
  scene.beginPath();
  for (const corner of corners) scene.lineTo(corner.x, corner.y);
  scene.closePath();
  scene.stroke();
  // gone by the time we are through
  drawGlow(x, y, Math.min(size * 1.6 + radius * 0.2, layout.width * 2), 0.4 * opening * (1 - getDive()));
}

function drawScene() {
  updatePower();
  scene.clearRect(0, 0, layout.width, layout.height);
  drawWorld(getDive() < 1 ? "archery" : "sky");
}

// A streak of light behind the arrow, plus lines rushing past to show the speed
function drawBeam({ tip, nock }, camera) {
  const strength = smooth(shot.progress / 0.15);
  const head = camera.project(tip.x, tip.y, tip.z);
  const tail = camera.project(nock.x, nock.y, Math.max(camera.z + 0.25, nock.z - 1.5));
  const angle = Math.atan2(tail.y - head.y, tail.x - head.x);
  const length = Math.max(Math.hypot(tail.x - head.x, tail.y - head.y), layout.height * 0.6);

  scene.save();
  scene.globalCompositeOperation = "lighter";
  scene.translate(head.x, head.y);
  scene.rotate(angle);
  for (const [spread, color, amount] of [[0.1, LIGHT_COLOR, 0.2], [0.035, tint("255 236 190"), 0.3]]) {
    const beam = scene.createLinearGradient(0, 0, length, 0);
    beam.addColorStop(0, `rgb(${color} / ${amount * strength})`);
    beam.addColorStop(1, `rgb(${color} / 0)`);
    scene.fillStyle = beam;
    scene.beginPath();
    scene.moveTo(0, 0);
    scene.lineTo(length, -length * spread);
    scene.lineTo(length, length * spread);
    scene.fill();
  }
  scene.restore();

  scene.save();
  scene.globalCompositeOperation = "lighter";
  scene.strokeStyle = `rgb(${tint("255 226 170")} / ${0.2 * strength})`;
  scene.lineCap = "round";
  const reach = Math.hypot(layout.width, layout.height) / 2;
  for (let i = 0; i < 14; i++) {
    const turn = i * 2.4; // spreads the lines evenly around the arrow
    const along = (shot.progress * 2.4 + i * 0.37) % 1;
    const from = reach * mix(0.25, 1, along);
    const to = from + reach * 0.16 * along;
    scene.lineWidth = 0.5 + 2 * along;
    scene.beginPath();
    scene.moveTo(head.x + Math.cos(turn) * from, head.y + Math.sin(turn) * from);
    scene.lineTo(head.x + Math.cos(turn) * to, head.y + Math.sin(turn) * to);
    scene.stroke();
  }
  scene.restore();
}

function drawWorld(view) {
  const sky = view === "sky";
  const { width, height, bowSize, treeScale } = layout;
  const arrow = getArrow(layout);
  const camera = getCamera(layout, arrow, view);
  const light = getLight(arrow);
  const inHand = shot.phase === "ready" || shot.phase === "pulling";
  const trees = sky ? getFinaleTrees(layout, camera) : layout.trees;

  // A quick shake when the arrow lands
  scene.save();
  if (shot.phase === "hit" && !reducedMotion.matches && shot.sinceHit < 0.3) {
    const strength = 7 * (1 - shot.sinceHit / 0.3);
    scene.translate(Math.sin(shot.sinceHit * 90) * strength, Math.cos(shot.sinceHit * 75) * strength);
  }

  // Far things first, so near things cover them
  if (sky) drawFireworks();
  drawGround(layout, camera, light);
  for (const [x, distance] of trees) {
    if (distance - camera.z > 0.3) drawTreeShadow(x, distance, light, camera);
  }
  for (const [x, distance] of trees) {
    const away = distance - camera.z;
    if (away > 0.3) {
      const spot = camera.project(x, 0, distance);
      drawTree({ ...spot, size: spot.size * treeScale }, away, {
        lit: lightAt(light, x, distance),
        side: x < light.x ? 1 : -1,
        dim: light.dim,
        seed: x * 7 + distance * 3,
        bulbs: sky ? 1 : light.dim * smooth((light.z + 4.5 - distance) / 1.6),
      });
    }
  }
  if (sky) {
    scene.restore();
    return;
  }

  const center = camera.project(0, layout.targetHeight, TARGET_DISTANCE);
  const foot = camera.project(0, 0, TARGET_DISTANCE);
  drawTarget({ x: center.x, y: center.y, radius: layout.targetRadius * center.size, footY: foot.y });
  drawHole({ x: center.x, y: center.y, radius: layout.targetRadius * center.size });

  // After release, your hands and bow drop out of view
  const hand = bowSize * 0.2;
  const nock = camera.project(arrow.nock.x, arrow.nock.y, arrow.nock.z);
  const charge = shot.pull; // stays full once the arrow is flying
  const leaving = clamp01((shot.progress * FLIGHT_SECONDS) / 0.45);
  const holding = inHand ? nock : layout.getNock();
  const drawHands = (part) => {
    if (leaving >= 1) return;
    scene.save();
    scene.translate(0, leaving * leaving * height * 0.8);
    part();
    scene.restore();
  };

  drawHands(() => {
    // Seen from where you stand, even while the camera flies away
    const bow = getBow(layout, inHand ? camera : getCamera(layout, getArrow(layout, 0), view, 0));
    const { grip, ring } = bow;
    // Both arms are behind the bow and arrow, and the string hand sits low and to the
    // side, so the middle of the feathers stays in view
    drawArm({ x: width / 2 - bowSize * 1.3, y: height + hand }, { x: grip.x - hand * 0.2, y: grip.y + hand * 0.6 }, hand);
    drawBow(bow, inHand ? charge : 1 - leaving);
    if (!inHand) {
      // Let go: the string snaps straight and shakes
      const shake = Math.cos(leaving * 40) * (1 - leaving) ** 2 * bowSize * 0.09;
      const middle = { x: ring.x + shake, y: mix(bow.tips[0].y, bow.tips[1].y, 0.5) };
      drawString(bow, middle, 0, (1 - leaving) * 0.6);
    }
    drawArm({ x: width / 2 + bowSize * 1.3, y: height + hand * 2 }, { x: holding.x + hand * 0.95, y: holding.y + hand * 0.85 }, hand * 1.15);
  });
  if (inHand) drawAimRing(layout); // over the bow, so the ring never hides
  if (shot.phase === "flying") drawBeam(arrow, camera);
  drawSparkles(camera);
  if (light.power > 0 && !hasLanded()) {
    const head = camera.project(arrow.tip.x, arrow.tip.y, arrow.tip.z);
    const reach = Math.min(Math.max(head.size * 0.7, bowSize * 0.55), width * 0.6);
    // Softer up close, so the target keeps its colors
    const soften = mix(1, 0.5, smooth((shot.progress - 0.7) / 0.3));
    drawGlow(head.x, head.y, reach, (inHand ? 0.25 : 0.6) * light.power * soften);
    if (shot.phase === "flying") drawGlow(head.x, head.y, reach * 0.3, 0.4 * soften, 1, tint("255 244 214")); // brighter at the tip
  }
  if (inHand) drawEnergy(nock.x, nock.y, bowSize * 0.85, charge); // gathers around the feathers
  drawArrow(layout, arrow, camera, charge); // in front of its own light, so it stays clear
  if (inHand) {
    // In front of the feathers, because it is the closest thing to you
    const quiver = reducedMotion.matches ? 0 : Math.sin(getChargeTime() * 70) * 1.2 * smooth((charge - 0.75) / 0.25);
    drawString(getBow(layout, camera), { x: nock.x + quiver, y: nock.y }, bowSize * 0.21 * smooth(charge * 1.1), charge);
  }
  if (inHand && charge > 0.02) {
    // Power running from the feathers up to the arrowhead
    const head = camera.project(arrow.tip.x, arrow.tip.y, arrow.tip.z);
    const size = bowSize * 0.05 * mix(1, 1.4, charge);
    const from = nock.y - size * 6;
    scene.save();
    scene.globalCompositeOperation = "lighter";
    drawLine([[nock.x, from], [head.x, head.y]], `rgb(${tint("255 190 80")} / ${0.35 * charge})`, size * 1.6);
    scene.setLineDash([size * 1.2, size * 2.2]);
    scene.lineDashOffset = -getChargeTime() * size * 16;
    drawLine([[nock.x, from], [head.x, head.y]], `rgb(${tint("255 250 225")} / ${charge})`, size * 0.5);
    scene.restore();
    drawGlow(nock.x, nock.y, size * 3, 0.3 * charge, 1, tint("255 244 214")); // the very center shines
  }
  scene.restore();

  // Short, soft flash
  if (shot.phase === "hit" && !reducedMotion.matches && shot.sinceHit < 0.5) {
    scene.globalAlpha = 0.3 * (1 - shot.sinceHit / 0.5) ** 2;
    scene.fillStyle = tint("#FFF4D6");
    scene.fillRect(0, 0, width, height);
    scene.globalAlpha = 1;
  }
}

// ---------- Sound: aiming, power, whoosh, hit, fireworks and music ----------

// The clips come from sounds.js. Browsers only allow sound after a tap or key press.
const muteButton = document.getElementById("mute");
const sound = { context: null, master: null, clips: {}, muted: false, whoosh: null, scratch: null, power: null, music: null, song: null, playing: new Set() };

function setUpSound() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || typeof SOUND_CLIPS === "undefined") return;
  const context = new Context();
  sound.context = context;
  sound.master = context.createGain();
  sound.master.gain.value = sound.muted ? 0 : 1;
  const limiter = context.createDynamicsCompressor(); // keeps overlapping bursts from getting too loud
  limiter.threshold.value = -14;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.2;
  sound.master.connect(limiter).connect(context.destination);

  for (const [name, list] of Object.entries(SOUND_CLIPS)) {
    sound.clips[name] = [];
    for (const text of list) {
      const bytes = Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
      context.decodeAudioData(bytes.buffer, (buffer) => {
        // Skip any silence at the start, so the sound lands exactly on the picture
        const start = buffer.getChannelData(0).findIndex((level) => Math.abs(level) > 0.02);
        sound.clips[name].push({ buffer, start: Math.max(0, start) / buffer.sampleRate });
      }, () => {}); // no sound is fine, the greeting still works
    }
  }
}

function wakeSound() {
  if (navigator.userActivation?.isActive === false) return; // some keys, like Escape, do not count
  if (!sound.context) setUpSound();
  if (sound.context && sound.context.state !== "running" && !document.hidden) sound.context.resume().catch(() => {});
}
for (const type of ["pointerup", "click", "keydown"]) document.addEventListener(type, wakeSound, true);

// Quiet while the page is in the background
document.addEventListener("visibilitychange", () => {
  if (!sound.context) return;
  if (document.hidden) sound.context.suspend().catch(() => {});
  else sound.context.resume().catch(() => {});
});

const canPlay = (name) => sound.context?.state === "running" && sound.clips[name].length > 0;

// Plays one clip through the given steps, such as a filter and a volume
function playClip(name, rate, steps) {
  const { buffer, start } = pick(sound.clips[name]);
  const source = sound.context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate; // lower = slower and deeper
  [...steps, sound.master].reduce((from, to) => from.connect(to), source);
  source.start(0, start);
  sound.playing.add(source);
  source.onended = () => sound.playing.delete(source);
  return source;
}

const WHOOSH_VOLUME = 1.6;

// Rushing air that follows the arrow: its pitch, brightness and volume all come
// from the arrow's real speed, so the sound slows down exactly as the arrow does
function startWhoosh() {
  if (!canPlay("air")) return;
  const filter = sound.context.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.8;
  filter.frequency.value = 500;
  const volume = sound.context.createGain();
  volume.gain.value = 0;
  sound.whoosh = { filter, volume, source: playClip("air", 1, [filter, volume]) };
}

// Aiming: soft ticks while the bow turns. They come quicker and higher as the target
// gets nearer, until the aim clicks into place.
let tickTravel = 0;
function playAiming(moved, offBy, justAligned) {
  if (justAligned) {
    tickTravel = 0;
    playSimple("lock", 1, 0.8);
    return;
  }
  const near = clamp01(1 - (offBy - 1) / 6); // 0 = far off, 1 = nearly there
  tickTravel += moved;
  if (tickTravel < mix(26, 9, near)) return;
  tickTravel = 0;
  playSimple("tick", mix(0.6, 1.25, near), mix(0.35, 0.8, near));
}

function playSimple(name, rate, volume) {
  if (!canPlay(name)) return;
  const gain = sound.context.createGain();
  gain.gain.value = volume;
  playClip(name, rate, [gain]);
}

// Powering up: a warm hum that rises and shimmers with the pull, made live so it
// follows your hand exactly
const POWER_VOLUME = 0.08;
function updatePower() {
  const pull = shot.phase === "ready" || shot.phase === "pulling" ? shot.pull : 0;
  if (!sound.power) {
    if (pull <= 0 || sound.context?.state !== "running") return;
    const { context, master } = sound;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    const shimmer = context.createGain();
    const volume = context.createGain();
    volume.gain.value = 0;
    const wave = context.createOscillator(); // makes the hum pulse
    const depth = context.createGain();
    depth.gain.value = 0.3;
    wave.connect(depth).connect(shimmer.gain);
    const notes = [[1, "triangle"], [1.5, "triangle"], [2.01, "sine"], [3, "sine"], [4.02, "sine"]].map(([times, type]) => {
      const note = context.createOscillator();
      note.type = type;
      note.connect(filter);
      return { note, times };
    });
    filter.connect(shimmer).connect(volume).connect(master);
    for (const { note, times } of notes) note.frequency.value = 110 * times;
    filter.frequency.value = 300;
    for (const source of [wave, ...notes.map(({ note }) => note)]) source.start();
    sound.power = { filter, volume, wave, notes };
  }
  const { filter, volume, wave, notes } = sound.power;
  const now = sound.context.currentTime;
  const glide = (setting, value) => setting.setTargetAtTime(value, now, 0.04);
  if (pull > 0) {
    for (const { note, times } of notes) glide(note.frequency, 110 * 2 ** (pull * 1.25) * times);
    glide(filter.frequency, 300 + 2600 * pull ** 2);
    glide(wave.frequency, mix(4, 13, pull));
    glide(volume.gain, POWER_VOLUME * mix(0.25, 1, pull));
  } else {
    glide(volume.gain, 0);
    for (const source of [wave, ...notes.map(({ note }) => note)]) source.stop(now + 0.4);
    sound.power = null;
  }
}

// Background music, from the first firework until Replay
const MUSIC_VOLUME = 0.6;
async function startMusic() {
  if (typeof MUSIC_CLIP === "undefined" || !sound.context || sound.music) return;
  const music = { source: null, volume: null };
  sound.music = music;
  if (!sound.song) {
    sound.song = new Promise((done) => {
      const bytes = Uint8Array.from(atob(MUSIC_CLIP), (letter) => letter.charCodeAt(0));
      sound.context.decodeAudioData(bytes.buffer, done, () => done(null));
    });
  }
  const buffer = await sound.song;
  if (!buffer || sound.music !== music) return; // replayed meanwhile
  const { context, master } = sound;
  music.volume = context.createGain();
  music.volume.gain.value = 0;
  music.volume.gain.setTargetAtTime(MUSIC_VOLUME, context.currentTime, 0.5);
  music.source = context.createBufferSource();
  music.source.buffer = buffer;
  music.source.loop = true;
  music.source.loopStart = 0.2; // clear of the file's edges, so the repeat has no gap
  music.source.loopEnd = 0.2 + MUSIC_LOOP;
  music.source.connect(music.volume).connect(master);
  music.source.start(0, 0.05);
}

function stopMusic() {
  const { music } = sound;
  sound.music = null;
  if (!music?.source) return;
  music.volume.gain.setTargetAtTime(0, sound.context.currentTime, 0.15);
  music.source.stop(sound.context.currentTime + 1);
}

// Writing the name: a pencil scratching on paper, following the arrow's real strokes.
// Downstrokes press harder and sound deeper, upstrokes are lighter, and it lifts off
// the paper between letters.
const SCRATCH_VOLUME = 1.1;
function startScratch() {
  stopScratch();
  if (!canPlay("scratch")) return;
  const volume = sound.context.createGain();
  volume.gain.value = 0;
  const source = playClip("scratch", 1, [volume]);
  source.loop = true; // a slow phone could need longer than the clip
  sound.scratch = { source, volume };
}

// "touching" is false on the hop to the next letter; dx and dy are the latest movement
function updateScratch(touching, dx, dy) {
  if (!sound.scratch) return;
  const { source, volume } = sound.scratch;
  const now = sound.context.currentTime;
  const length = Math.hypot(dx, dy);
  const down = length ? dy / length : 0; // 1 = straight down, -1 = straight up
  volume.gain.setTargetAtTime(touching && length ? SCRATCH_VOLUME * mix(0.45, 1, (down + 1) / 2) : 0, now, 0.012);
  source.playbackRate.setTargetAtTime(mix(1.2, 0.9, (down + 1) / 2), now, 0.02);
}

function stopScratch() {
  if (!sound.scratch) return;
  const { source, volume } = sound.scratch;
  sound.scratch = null;
  volume.gain.setTargetAtTime(0, sound.context.currentTime, 0.03);
  source.stop(sound.context.currentTime + 0.3);
}

function updateWhoosh() {
  if (!sound.whoosh) return;
  const { source, filter, volume } = sound.whoosh;
  const now = sound.context.currentTime;
  const glide = (setting, value, seconds) => setting.setTargetAtTime(value, now, seconds);
  if (shot.phase === "flying") {
    const speed = speedAt(shot.progress);
    const start = smooth(shot.progress / 0.12); // swells as it leaves the bow
    glide(source.playbackRate, mix(0.3, 1.25, speed) * mix(0.7, 1, start), 0.03);
    glide(filter.frequency, 200 + 1900 * speed ** 1.5 * mix(0.4, 1, start), 0.03);
    glide(volume.gain, WHOOSH_VOLUME * start * mix(0.15, 1, speed), 0.03);
  } else {
    // Through the target: a last breath of air, sinking away
    glide(source.playbackRate, 0.3, 0.15);
    glide(filter.frequency, 150, 0.15);
    glide(volume.gain, 0, 0.12);
    source.stop(now + 1);
    sound.whoosh = null;
  }
}

// Each firework sounds a little different, and comes from its own side of the sky
function playFirework(name, { x, radius }, volume, rate) {
  if (!canPlay(name)) return;
  const gain = sound.context.createGain();
  gain.gain.value = volume * mix(0.75, 1.1, clamp01((radius - 0.3) / 0.14)); // bigger = louder
  const steps = [gain];
  if (sound.context.createStereoPanner) {
    const side = sound.context.createStereoPanner();
    side.pan.value = clamp01(x) * 1.2 - 0.6;
    steps.push(side);
  }
  playClip(name, rate, steps);
}
const playBurst = (burst) => {
  if (!reducedMotion.matches) playFirework("burst", burst, 1, random(0.74, 0.9) * mix(1.06, 0.94, clamp01((burst.radius - 0.3) / 0.14)));
};
const playCrackle = (burst) => playFirework("crackle", burst, 0.14, random(0.9, 1.2));

function stopSounds() {
  for (const source of sound.playing) source.stop();
  sound.playing.clear();
  sound.whoosh = null;
  sound.scratch = null;
  stopMusic();
}

// A quick fade, so nothing clicks
function updateVolume() {
  if (!sound.context) return;
  sound.master.gain.setTargetAtTime(sound.muted ? 0 : 1, sound.context.currentTime, 0.02);
}

muteButton.addEventListener("click", () => {
  sound.muted = !sound.muted;
  muteButton.dataset.muted = sound.muted;
  muteButton.setAttribute("aria-label", sound.muted ? "Unmute sound" : "Mute sound");
  document.getElementById("mute-label").textContent = sound.muted ? "Unmute" : "Mute";
  updateVolume();
});

// ---------- Aiming and launching ----------

const launchButton = document.getElementById("launch");
let SPARKLE_COLORS = [GOLD, GOLD, SPARKLE_COLOR, SNOW_COLOR];
const PULL_SECONDS = 0.25; // letting go of a pull that is already far back
const BUTTON_PULL_SECONDS = 1.1; // the Launch button pulls slowly, so the power-up can be seen
const FULL_POWER_SECONDS = 0.2; // held at full power before it fires
const ENOUGH_PULL = 0.6; // pull at least this far for letting go to fire
let sceneFrame = 0;
let sceneTime = 0;
let drag = null; // the finger or mouse currently aiming or pulling
let finaleTimer = 0;
let trailDebt = 0; // part of a sparkle still owed, so all screens get the same trail

function setPhase(phase) {
  shot.phase = phase;
  stage.dataset.phase = phase;
  actions.dataset.phase = phase; // the final page shows all the buttons
  updateColorCorner();
}

function addSparkle(point, speed, life, size, forward = 0) {
  const angle = random(0, Math.PI * 2);
  const push = random(0.2, 1) * speed;
  shot.sparkles.push({
    x: point.x, y: point.y, z: point.z,
    vx: Math.cos(angle) * push,
    vy: Math.sin(angle) * push,
    vz: forward,
    age: 0,
    life: random(0.5, 1) * life,
    size: random(0.35, 1) * size,
    color: SPARKLE_COLORS[Math.floor(random(0, SPARKLE_COLORS.length))],
  });
}

function updateSparkles(seconds) {
  const arrowEnd = shot.phase === "flying" ? getArrow(layout).nock.z : Infinity;
  for (const sparkle of shot.sparkles) {
    sparkle.age += seconds;
    sparkle.x += sparkle.vx * seconds;
    sparkle.y += sparkle.vy * seconds;
    sparkle.vy -= 0.25 * seconds; // drift down
    if (sparkle.vz) {
      // Carried along behind the arrow, but never past it
      sparkle.z = Math.min(sparkle.z + sparkle.vz * seconds, Math.max(sparkle.z, arrowEnd));
      sparkle.vz *= Math.exp(-2.5 * seconds);
    }
  }
  shot.sparkles = shot.sparkles.filter((sparkle) => sparkle.age < sparkle.life);
}

function leaveTrail(from, to, seconds) {
  trailDebt += 750 * seconds;
  const count = Math.floor(trailDebt);
  trailDebt -= count;
  const arrowSpeed = (to.z - from.z) / seconds;
  for (let i = 0; i < count; i++) {
    // Fill the gap flown since the last frame, so the trail has no holes
    const amount = Math.random();
    addSparkle({
      x: mix(from.x, to.x, amount) + random(-0.02, 0.02),
      y: mix(from.y, to.y, amount) + random(-0.02, 0.02),
      z: mix(from.z, to.z, amount),
    }, 0.2, 0.9, 0.045, arrowSpeed * random(0.55, 0.95));
  }
}

function animateScene(time) {
  const seconds = Math.min((time - sceneTime) / 1000, 0.05);
  sceneTime = time;
  updateSparkles(seconds);

  if (shot.settling) {
    const step = Math.min(1, seconds * 12);
    shot.aim.x -= shot.aim.x * step;
    shot.aim.y -= shot.aim.y * step;
    if (Math.hypot(shot.aim.x, shot.aim.y) < 0.004) {
      shot.aim = { x: 0, y: 0 };
      shot.settling = false;
    }
  }

  // Let go too early: the string eases forward again
  if (shot.phase === "ready" && !drag && shot.pull > 0) {
    shot.pull = Math.max(0, shot.pull - seconds * 5);
  }

  if (shot.phase === "pulling") {
    shot.pull = Math.min(1, shot.pull + seconds / (shot.byButton ? BUTTON_PULL_SECONDS : PULL_SECONDS));
    if (shot.pull === 1) shot.held += seconds;
    if (shot.pull === 1 && (!shot.byButton || shot.held >= FULL_POWER_SECONDS)) {
      setPhase("flying");
      playSimple("twang", 1, 0.8);
      startWhoosh();
    }
  } else if (shot.phase === "flying") {
    const before = getArrow(layout).nock;
    shot.progress = Math.min(1, shot.progress + seconds / FLIGHT_SECONDS);
    leaveTrail(before, getArrow(layout).nock, seconds);
    if (shot.progress === 1) hitTarget();
  } else if (hasLanded()) {
    shot.sinceHit += seconds;
    if (shot.sinceHit < PIERCE_SECONDS) {
      // Sparks spray back out of the opening
      const bullseye = { x: 0, y: layout.targetHeight, z: TARGET_DISTANCE };
      for (let i = 0; i < 2; i++) addSparkle(bullseye, 0.7, 0.8, 0.05, -random(0.2, 1));
    }
    if (shot.phase === "hit" && shot.sinceHit > BULLSEYE_SECONDS) startFinale();
    if (shot.phase === "finale") {
      shot.finaleTime += seconds;
      updateLighter();
      if (shot.finaleTime > LIGHTER_ENDS) updateWriter(seconds);
      updateFireworks(seconds);
    }
  }

  drawScene();
  updateWhoosh();
  // Pulled back: keep the energy moving, even while the finger holds still
  const charged = shot.phase === "ready" && shot.pull > 0 && (!drag || !reducedMotion.matches);
  const busy = shot.settling || charged || shot.phase === "pulling" || shot.phase === "flying" ||
    shot.sparkles.length > 0 || (hasLanded() && !reducedMotion.matches);
  sceneFrame = busy ? requestAnimationFrame(animateScene) : 0;
}

function startLoop() {
  if (sceneFrame) return; // already running
  sceneTime = performance.now();
  sceneFrame = requestAnimationFrame(animateScene);
}

// Snapchat opens links in a window that slides down with the finger, so dragging down can't
// aim or pull the bow. There, the bow starts at the right height: drag sideways, then tap Launch.
let sidewaysAim = /snapchat/i.test(navigator.userAgent);
let stuckDrags = 0;

// Other apps can have the same kind of window. Two drags that end still needing to go down
// switch to sideways aiming too.
function checkStuck() {
  if (sidewaysAim || shot.aligned || shot.aim.y * layout.aimRange > -getAllowed() * 0.6) return;
  stuckDrags += 1;
  if (stuckDrags < 2) return;

  sidewaysAim = true;
  if (Math.abs(shot.aim.x) * layout.aimRange <= getAllowed()) {
    shot.aligned = true; // only the height was off
    showStatus();
    settleAim();
  } else {
    waitingAim = { x: shot.aim.x, y: 0 };
    swingBowBack();
  }
}

// How near the aim is, used to color the text and the aiming ring
const GREEN = "#7CF29A";
const STATUS_COLORS = { start: SNOW_COLOR, far: "#FF8080", near: GREEN, close: GREEN, ready: "#FFD166" }; // the same in every theme

function getCloseness() {
  if (shot.aligned) return "ready";
  if (!shot.touched) return "start";
  const offBy = (Math.hypot(shot.aim.x, shot.aim.y) * layout.aimRange) / getAllowed();
  if (offBy < 2.2) return "close";
  return offBy < 4.5 ? "near" : "far";
}

// Which way to keep dragging, such as "Keep going up and left"
function getDirections() {
  const x = shot.aim.x * layout.aimRange;
  const y = shot.aim.y * layout.aimRange;
  const allowed = getAllowed();
  const up = y > allowed * 0.6;
  const down = y < -allowed * 0.6;
  const left = x > allowed * 0.6;
  const right = x < -allowed * 0.6;

  const words = [up && "up", down && "down", left && "left", right && "right"].filter(Boolean);
  return `${getCloseness() === "close" ? "Almost! A bit" : "Keep going"} ${words.join(" and ")}`;
}

function getInstruction() {
  if (shot.phase === "hit") return "Bullseye!";
  if (shot.aligned) {
    if (shot.pull >= ENOUGH_PULL) return "Let go to fire!";
    return sidewaysAim ? "Tap Launch!" : "Hold and pull back \u2193";
  }
  if (shot.touched) return getDirections();
  return sidewaysAim ? "Drag left or right to aim" : "Drag to aim at the target";
}

// The button doubles as the status, and the title says what to do next
function showStatus() {
  const { phase, aligned } = shot;
  stage.dataset.aligned = aligned;
  stageTitle.style.color = phase === "hit" ? "" : STATUS_COLORS[getCloseness()];
  launchButton.setAttribute("aria-disabled", String(phase === "ready" && !aligned));

  launchButton.textContent = aligned ? "Launch" : "Not Ready";

  // Only touch the text when it changes, so screen readers don't repeat it
  const instruction = getInstruction();
  if (stageTitle.textContent !== instruction) stageTitle.textContent = instruction;
}

// How close counts as lined up: forgiving on small screens
function getAllowed() {
  return Math.max(20, layout.radius);
}

function setAim(x, y) {
  const before = { ...shot.aim, aligned: shot.aligned };
  shot.aim.x = Math.min(1.1, Math.max(-1.1, x));
  shot.aim.y = sidewaysAim ? 0 : Math.min(0.6, Math.max(-0.6, y));

  const offBy = (Math.hypot(shot.aim.x, shot.aim.y) * layout.aimRange) / getAllowed();
  shot.aligned = offBy <= 1;
  const moved = Math.hypot(shot.aim.x - before.x, shot.aim.y - before.y) * layout.aimRange;
  playAiming(moved, offBy, shot.aligned && !before.aligned);
  showStatus();
  drawScene();
}

// Every round starts off target, on a random side
function startOffTarget() {
  const side = Math.random() < 0.5 ? -1 : 1;
  shot.aligned = false;
  shot.touched = false; // no directions until the first drag
  shot.aim = { x: side * random(0.75, 1), y: sidewaysAim ? 0 : random(-0.3, 0.4) };
}

// ---------- Launch counter ----------

// Tells GoatCounter that an arrow was launched: once per page load, so Replay doesn't count.
// It sends "launch-7" for a link with id=7, "launch-friend" for a link made with "Send to a
// friend", or "launch-general" without an id. Never a name.
let launchCounted = false;
function countLaunch() {
  if (launchCounted || params.has("preview")) return;
  launchCounted = true;
  const id = params.get("id") ?? "";
  const label = /^(\d{1,6}|friend)$/.test(id) ? `launch-${id}` : "launch-general"; // no other text gets in
  try {
    const counter = window.goatcounter;
    // GoatCounter also adds everything after the "?" in the address (q), which has the name.
    // Take it out again before anything is sent.
    const getData = counter.get_data;
    counter.get_data = (...options) => ({ ...getData(...options), q: "" });
    // The empty referrer keeps out the address of the page before, which can have the name too
    counter.count({ event: true, path: label, title: label, referrer: "" });
  } catch {
    // Blocked or not loaded: this launch isn't counted, and nothing else changes
  }
}

function launch() {
  if (shot.phase !== "ready" || !shot.aligned || popup.open) return;
  countLaunch();

  if (reducedMotion.matches) {
    shot.pull = 1;
    shot.progress = 1;
    hitTarget();
    shot.sinceHit = PIERCE_SECONDS * 0.4; // a still of the arrow going through
    finaleTimer = setTimeout(startFinale, BULLSEYE_SECONDS * 1000);
    drawScene();
    return;
  }

  shot.byButton = shot.pull < ENOUGH_PULL;
  shot.held = 0;
  setPhase("pulling");
  startLoop();
}

function hitTarget() {
  setPhase("hit");
  playSimple("hit", 1, 1.2);
  shot.sinceHit = 0;
  if (!reducedMotion.matches) {
    const bullseye = { x: 0, y: layout.targetHeight, z: TARGET_DISTANCE };
    for (let i = 0; i < 130; i++) { // a ring of sparks from the edge of the opening
      const turn = random(0, Math.PI * 2);
      const edge = layout.targetRadius * 0.46;
      addSparkle({ ...bullseye, x: Math.cos(turn) * edge, y: bullseye.y + Math.sin(turn) * edge }, 1.3, 1.1, 0.07);
    }
  }
  showStatus();
}

function resetShot() {
  drag = null;
  stopSounds();
  endFinale();
  clearTimeout(finaleTimer);
  cancelAnimationFrame(sceneFrame);
  sceneFrame = 0;
  Object.assign(shot, { pull: 0, progress: 0, sinceHit: 0, finaleTime: 0, sparkles: [], settling: false });
  startOffTarget();
  setPhase("ready");
  showStatus();
  drawScene();
}

launchButton.addEventListener("click", launch);

// One finger does it all: drag to aim, and once the aim locks on, pull down
// and let go. It works in one long drag or in two separate ones.
const UNLOCK_DISTANCE = 70; // pixels dragged away before a locked aim lets go

function lockAim(event) {
  const room = stage.getBoundingClientRect().bottom - event.clientY - 20;
  drag.locked = true;
  drag.x = event.clientX;
  drag.y = event.clientY;
  drag.fullPull = Math.min(90, Math.max(45, room)); // shorter near the screen's edge
}

function pullOrUnlock(event) {
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  const away = sidewaysAim ? Math.abs(dx) : Math.max(Math.abs(dx), -dy);

  if (away > UNLOCK_DISTANCE && away > dy) {
    // Clearly heading elsewhere: go back to aiming, just outside the target
    const step = getAllowed() * 1.5;
    const sideways = sidewaysAim || Math.abs(dx) > -dy;
    drag.locked = false;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.aim = {
      x: sideways ? (Math.sign(dx) * step) / layout.aimRange : 0,
      y: sideways ? 0 : -step / layout.aimRange,
    };
    shot.settling = false;
    shot.pull = 0;
    setAim(drag.aim.x, drag.aim.y);
    return;
  }

  shot.pull = clamp01(dy / drag.fullPull);
  showStatus();
  drawScene();
  if (shot.pull > 0 && !reducedMotion.matches) startLoop();
}

stage.addEventListener("pointerdown", (event) => {
  if (shot.phase !== "ready" || !event.isPrimary || event.button !== 0) return;
  if (event.target.closest("button")) return; // the button has its own click
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, aim: { ...shot.aim }, locked: false };
  if (shot.aligned) lockAim(event);
  stage.setPointerCapture(event.pointerId); // keep following outside the window
});

stage.addEventListener("pointermove", (event) => {
  if (event.pointerId !== drag?.id) return;
  if (drag.locked) {
    pullOrUnlock(event);
    return;
  }

  shot.touched = true;
  setAim(
    drag.aim.x + (event.clientX - drag.x) / layout.aimRange,
    drag.aim.y + (event.clientY - drag.y) / layout.aimRange,
  );
  if (shot.aligned) {
    lockAim(event);
    settleAim();
  }
});

function endDrag(event) {
  if (event.pointerId !== drag?.id) return;
  drag = null;
  if (event.type === "pointerup" && shot.pull >= ENOUGH_PULL) {
    launch();
  } else if (shot.pull > 0) {
    startLoop(); // ease the string forward
    stageTitle.textContent = sidewaysAim ? "Tap Launch!" : "Hold and pull back \u2193";
  } else {
    checkStuck();
  }
}

stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag); // such as a call arriving mid-drag

// A good aim glides onto the exact center
function settleAim() {
  if (reducedMotion.matches) {
    shot.aim = { x: 0, y: 0 };
    drawScene();
    return;
  }
  shot.settling = true;
  startLoop();
}

startOffTarget();
setPhase("ready");
let layout = getLayout();
showStatus();

// Redraws whenever the space changes, such as rotating a phone
const sceneObserver = new ResizeObserver(resizeScene);
sceneObserver.observe(stage);
sceneObserver.observe(range);

// ---------- Finale: looping fireworks, the name, greeting and resolution ----------

const finale = document.getElementById("finale-screen");
const finaleTitle = document.getElementById("finale-title");
const finaleName = finaleTitle.querySelector(".name");
const words = finale.querySelector(".words");
const finaleResolution = document.getElementById("finale-resolution");
let FIREWORK_COLORS = ["255 209 102", "143 216 255", "245 249 255", "255 138 160", "124 242 154"];
let yearGlow = "255 236 180"; // the lighter sparks in "2027"
const ROCKET_SECONDS = 0.9;
const YEAR_EVERY = 6; // every few fireworks, one spells out the year
const TWINKLES_FROM = 0.4; // share of a burst's life before its sparks twinkle and crackle

// Positions are shares of the screen (0 to 1), so rotating a phone is no problem
// They start once the name is written.
const fireworks = { rockets: [], bursts: [], nextLaunch: Infinity, side: 1, volley: 0, lit: -1, untilYear: YEAR_EVERY };

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function launchRocket(x, y) {
  fireworks.rockets.push({ x, y, startX: 0.5 + (x - 0.5) * 0.7, color: pick(FIREWORK_COLORS), age: 0 });
}

function launchYear() {
  const spot = getYearSky();
  fireworks.untilYear = YEAR_EVERY;
  fireworks.rockets.push({
    ...spot, year: true, color: FIREWORK_COLORS[0], age: 0, startX: spot.x,
  });
}

// The biggest free spot for the year: above the words, or beside them
function getYearSky() {
  const { width, height } = layout;
  const area = finale.getBoundingClientRect();
  const top = words.getBoundingClientRect().top - area.top;
  const above = Math.min(width * 0.42, top * 1.15, 300);
  const beside = Math.min((width - wordsWidth) / 4 - 14, 300);
  const share = (size) => size / Math.min(width, height * 0.9);
  if (above >= beside) return { x: 0.5, y: Math.max(top * 0.48, above * 0.4) / height, radius: share(above) };
  fireworks.side *= -1;
  return { x: 0.5 + fireworks.side * (0.25 + wordsWidth / 4 / width), y: 0.3, radius: share(beside) };
}

// Turns the written year into dots, one spark each. 1 is half the width of the text.
let yearSparks = null;
function getYearSparks() {
  if (yearSparks) return yearSparks;
  const paper = makeCanvas(300, 110);
  const context = paper.getContext("2d");
  context.font = "700 110px Quicksand, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("2027", 150, 58, 290);
  const { data } = context.getImageData(0, 0, 300, 110);
  yearSparks = [];
  for (let y = 2; y < 110; y += 6) {
    for (let x = 2; x < 300; x += 6) {
      if (data[(y * 300 + x) * 4 + 3] > 128) yearSparks.push({ x: (x - 150) / 145, y: (y - 55) / 145 });
    }
  }
  return yearSparks;
}

// Where each spark flies, for a few different kinds of firework
function getSparks(kind, count) {
  if (kind === "year") return getYearSparks();
  if (kind === "star") {
    // Spread the sparks along the outline of a five-pointed star
    const corner = (n) => {
      const angle = (n / 10) * Math.PI * 2 - Math.PI / 2;
      const reach = n % 2 ? 0.42 : 1;
      return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
    };
    return Array.from({ length: count }, (_, i) => {
      const position = (i / count) * 10;
      const from = corner(Math.floor(position));
      const to = corner(Math.floor(position) + 1);
      return { x: mix(from.x, to.x, position % 1), y: mix(from.y, to.y, position % 1) };
    });
  }

  const turn = random(0, Math.PI * 2);
  return Array.from({ length: count }, (_, i) => {
    const angle = turn + (i / count) * Math.PI * 2;
    let reach = Math.sqrt(random(0.08, 1)); // a full ball
    if (kind === "ring") reach = i % 3 ? random(0.95, 1) : random(0.45, 0.5); // ring in a ring
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
  });
}

// "small" ones are over quickly, to leave a clear sky for the name
function explode({ x, y, color, small = false, year = false, radius }) {
  const kind = year ? "year" : pick(small ? ["ball", "ring", "star"] : ["ball", "ball", "ring", "star", "willow"]);
  const willow = kind === "willow";
  fireworks.bursts.push({
    x, y, year,
    colors: year ? [FIREWORK_COLORS[0], yearGlow] : willow ? [FIREWORK_COLORS[0], FIREWORK_COLORS[2]] : [color, pick(FIREWORK_COLORS)],
    radius: radius ?? (small ? 0.24 : random(0.3, 0.44)),
    gravity: year ? 0.004 : willow ? 0.13 : 0.05, // the year hangs in the air to be read
    life: year ? 3 : small ? 1.1 : willow ? 2.6 : random(1.5, 2),
    sparks: getSparks(kind, 120),
    age: 0,
    crackled: false,
  });
  playBurst(fireworks.bursts.at(-1));

  // Every burst lights up the name in its own color
  finaleName.style.setProperty("--burst", `rgb(${color})`);
  if (!reducedMotion.matches) {
    finaleName.animate([{ opacity: 0.6 }, { opacity: 0 }], {
      duration: 1000,
      easing: "ease-out",
      pseudoElement: "::after",
    });
  }
}

// Aims for the open sky around the words: above them, or beside them if there's room
function pickSky() {
  fireworks.side *= -1; // swap sides each time, so the sky stays balanced
  const area = finale.getBoundingClientRect();
  const box = words.getBoundingClientRect();
  const half = wordsWidth / 2 / area.width;
  const top = (box.top - area.top) / area.height;
  if (half < 0.36 && Math.random() < 0.65) {
    return { x: 0.5 + fireworks.side * random(half + 0.06, 0.46), y: random(0.12, 0.6) };
  }
  return { x: 0.5 + fireworks.side * random(0.05, 0.4), y: random(0.05, Math.max(0.1, top - 0.05)) };
}

// Sizes the dark, soft-edged panel that keeps fireworks away from the words
let wordsWidth = 0;
function fitPanel() {
  if (finale.hidden) return;
  const measure = document.createRange();
  const widths = [finaleName, finaleTitle.querySelector(".message"), finaleResolution].map((element) => {
    measure.selectNodeContents(element);
    return measure.getBoundingClientRect().width;
  });
  wordsWidth = Math.max(...widths);
  words.style.setProperty("--panel", `${Math.ceil(wordsWidth)}px`);
}

function updateFireworks(seconds) {
  const time = shot.finaleTime;
  if (time >= fireworks.nextLaunch) {
    fireworks.untilYear -= 1;
    fireworks.volley -= 1; // begin with a quick volley, then keep a steady rhythm
    if (fireworks.untilYear <= 0) {
      launchYear();
      fireworks.nextLaunch = time + 1.4; // a calmer moment, so it can be read
    } else {
      const { x, y } = pickSky();
      launchRocket(x, y);
      fireworks.nextLaunch = time + (fireworks.volley > 0 ? 0.15 : random(0.3, 0.75));
    }
  }

  for (const rocket of fireworks.rockets) {
    rocket.age += seconds;
    if (rocket.age >= ROCKET_SECONDS) explode(rocket);
  }
  for (const burst of fireworks.bursts) {
    burst.age += seconds;
    // The crackle starts the moment the sparks begin to twinkle
    if (!burst.crackled && burst.age >= burst.life * TWINKLES_FROM) {
      burst.crackled = true;
      playCrackle(burst);
    }
  }
  fireworks.rockets = fireworks.rockets.filter((rocket) => rocket.age < ROCKET_SECONDS);
  fireworks.bursts = fireworks.bursts.filter((burst) => burst.age < burst.life);
}

function drawBurst({ x, y, year, colors, radius, gravity, life, sparks, age }) {
  const { width, height } = layout;
  const size = radius * Math.min(width, height * 0.9);
  const left = 1 - age / life;
  const centerX = x * width;
  const centerY = y * height;
  if (age < 0.5) drawGlow(centerX, centerY, size * 1.6, 0.5 * (1 - age / 0.5), 1, colors[0]);

  // Sparks shoot out fast, slow down, then fall
  const spread = (time) => size * (1 - Math.exp(-3.4 * time));
  const fall = (time) => gravity * height * time * time;
  const before = Math.max(0, age - 0.24); // where the tail ends
  const [now, then, drop, dropThen] = [spread(age), spread(before), fall(age), fall(before)];

  scene.globalAlpha = Math.min(1, left * (year ? 3 : 1.7));
  scene.lineWidth = Math.max(1.4, size * (year ? 0.026 : 0.018)) * mix(0.5, 1, left);
  colors.forEach((color, group) => {
    // One path per color keeps this fast on phones
    scene.strokeStyle = scene.fillStyle = `rgb(${color})`;
    scene.beginPath();
    for (let i = group; i < sparks.length; i += colors.length) {
      const spark = sparks[i];
      scene.moveTo(centerX + spark.x * then, centerY + spark.y * then + dropThen);
      scene.lineTo(centerX + spark.x * now, centerY + spark.y * now + drop);
    }
    scene.stroke();

    // Twinkle while fading
    if (left > 1 - TWINKLES_FROM) return;
    for (let i = group; i < sparks.length; i += colors.length * 2) {
      if (Math.random() < 0.5) continue;
      drawSparkle(scene, centerX + sparks[i].x * now, centerY + sparks[i].y * now + drop, Math.max(3, size * 0.035));
    }
  });
  scene.globalAlpha = 1;
}

function drawFireworks() {
  const { width, height } = layout;
  for (const rocket of fireworks.rockets) {
    const at = (time) => {
      const climbed = 1 - (1 - clamp01(time / ROCKET_SECONDS)) ** 2;
      return { x: mix(rocket.startX, rocket.x, climbed) * width, y: mix(1.02, rocket.y, climbed) * height };
    };
    const head = at(rocket.age);
    const tail = at(rocket.age - 0.12);
    scene.strokeStyle = scene.fillStyle = `rgb(${rocket.color})`;
    scene.lineWidth = 2.5;
    scene.beginPath();
    scene.moveTo(tail.x, tail.y);
    scene.lineTo(head.x, head.y);
    scene.stroke();
    drawSparkle(scene, head.x, head.y, 8);
  }
  fireworks.bursts.forEach(drawBurst);
  drawLighter();
}

// ---------- The arrow as a lighter: it streaks over the sky and sets off fireworks ----------

const LIGHTER_STARTS = 0.3; // seconds into the finale, while the camera is still in the hole
const LIGHTER_SECONDS = 1.25;
const LIGHTER_ENDS = LIGHTER_STARTS + LIGHTER_SECONDS;
// Shares of the screen: out of the hole, then past the three fireworks it lights
const LIGHTER_STOPS = [{ x: 0.5, y: 0.42 }, { x: 0.2, y: 0.2 }, { x: 0.5, y: 0.09 }, { x: 0.8, y: 0.19 }];

// A smooth curve through all the stops; amount goes from 0 to 1
function getLighterSpot(amount) {
  const last = LIGHTER_STOPS.length - 1;
  const place = clamp01(amount) * last;
  const i = Math.min(last - 1, Math.floor(place));
  const t = place - i;
  const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((n) => LIGHTER_STOPS[Math.min(last, Math.max(0, n))]);
  const curve = (axis) => 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t +
    (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t +
    (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3);
  return { x: curve("x") * layout.width, y: curve("y") * layout.height };
}

const getSkyUnit = () => Math.min(layout.width, layout.height) / 390; // sizes that suit any screen

// Which way the arrow flies there; it comes in pointing straight ahead
function getLighterAngle(amount) {
  const back = getLighterSpot(Math.max(0, amount - 0.03));
  const ahead = getLighterSpot(Math.min(1, amount + 0.03));
  return mix(-Math.PI / 2, Math.atan2(ahead.y - back.y, ahead.x - back.x), smooth(amount * 7));
}

const getLighterAmount = () => (shot.finaleTime - LIGHTER_STARTS) / LIGHTER_SECONDS;

// Each stop it passes goes off as a firework
function updateLighter() {
  const passed = Math.floor(getLighterAmount() * (LIGHTER_STOPS.length - 1));
  while (fireworks.lit < Math.min(passed, LIGHTER_STOPS.length - 1)) {
    fireworks.lit += 1;
    explode({ ...LIGHTER_STOPS[fireworks.lit], color: FIREWORK_COLORS[fireworks.lit - 1], small: true });
    if (fireworks.lit === 1) startMusic();
  }
}

function drawLighter() {
  const amount = getLighterAmount();
  if (reducedMotion.matches || amount < 0 || fireworks.lit < 0) return;
  const unit = getSkyUnit();

  // A burning trail: sparks left along the way, drifting down as they fade
  scene.save();
  scene.globalCompositeOperation = "lighter";
  scene.lineCap = "round";
  for (let i = 0; i < 24; i++) {
    const [from, to] = [amount - i * 0.02, amount - (i + 1) * 0.02];
    if (to < 0 || from > 1) continue;
    const [a, b] = [getLighterSpot(from), getLighterSpot(to)];
    drawLine([[a.x, a.y], [b.x, b.y]], `rgb(${tint("255 205 110")} / ${0.75 * (1 - i / 24) ** 1.5})`, mix(7, 1.5, i / 24) * unit);
  }
  for (let i = 0; i < 90; i++) {
    const age = i / 90; // seconds since the arrow was there, up to about half
    const then = amount - (age * 0.6) / LIGHTER_SECONDS;
    if (then < 0 || then > 1) continue;
    const spot = getLighterSpot(then);
    const loose = Math.sin(i * 12.9898 + Math.floor(then * 60)) * age * 26 * unit;
    scene.globalAlpha = (1 - age) ** 1.5;
    scene.fillStyle = SPARKLE_COLORS[i % SPARKLE_COLORS.length];
    drawSparkle(scene, spot.x + loose, spot.y + Math.cos(i * 7.3) * age * 18 * unit + age * age * 60 * unit, mix(8, 2.5, age) * unit);
  }
  scene.restore();

  if (amount > 1 && (writer.active || finale.classList.contains("lit"))) return; // now it's writing the name
  const tip = getLighterSpot(amount);
  const angle = getLighterAngle(Math.min(1, amount));
  drawGlow(tip.x, tip.y, 90 * unit, 0.6);
  paintArrowAt(tip, angle, mix(60, 84, smooth(amount * 3)) * unit, unit);
  drawGlow(tip.x, tip.y, 34 * unit * random(0.85, 1.15), 0.95, 1, tint("255 244 214"));
}

// A glowing arrow whose tip is at the given point
function paintArrowAt(tip, angle, length, unit) {
  const nock = { x: tip.x - Math.cos(angle) * length, y: tip.y - Math.sin(angle) * length };
  paintArrow(nock, tip, 4 * unit, 2 * unit, 1);
}

// Load the finale's fonts early, so they are ready before the arrow lands
const finaleFonts = Promise.allSettled([
  document.fonts.load('1em "Pesta Tahun Baru"'),
  document.fonts.load('700 1em "Cinzel Decorative"', "2027"),
]);
let finaleRun = 0;
let finaleFontsReady = false; // the letters have their final shape

// The sparkler traces the special font, so on a slow connection give it a moment
async function startWriting() {
  const run = ++finaleRun;
  const waited = new Promise((done) => setTimeout(done, 4000, "too slow"));
  const result = await Promise.race([finaleFonts, waited]);
  finaleFontsReady = result !== "too slow";
  if (shot.phase !== "finale" || run !== finaleRun) return; // replayed meanwhile
  fitNames();
  fitPanel();
  prepareWriter();
}

function startFinale() {
  setPhase("finale");
  shot.finaleTime = 0;
  Object.assign(fireworks, { rockets: [], bursts: [], nextLaunch: Infinity, volley: 0, lit: 0, untilYear: YEAR_EVERY });

  // textContent keeps the resolution as plain text, like the name
  finaleResolution.hidden = !guest.resolution;
  finaleResolution.querySelector("span").textContent = guest.resolution;
  finale.hidden = false;
  fitNames();
  fitPanel();
  finaleTitle.focus({ preventScroll: true });

  if (reducedMotion.matches) {
    // A still picture: fireworks frozen mid-burst, everything visible at once
    shot.finaleTime = 10;
    showWords();
    for (const [x, y] of [[0.2, 0.16], [0.8, 0.2]]) explode({ x, y, color: pick(FIREWORK_COLORS) });
    explode({ ...getYearSky(), year: true, color: FIREWORK_COLORS[0] });
    for (const burst of fireworks.bursts) burst.age = 0.7;
    drawScene();
    startMusic();
  } else {
    startWriting();
    startLoop();
  }
}

function endFinale() {
  closeColorMenu();
  writer.active = false;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, writerCanvas.width, writerCanvas.height);
  finale.hidden = true;
  finale.classList.remove("lit");
  actions.classList.remove("shown");
  hideInvite();
}

onScreenChange(() => {
  if (shot.phase !== "finale") return;
  finishWriting();
  fitPanel();
});

// ---------- Colors: a popup step, then a button at the bottom ----------

const colorLists = document.querySelectorAll(".color-list"); // the popup step has its own

for (const list of colorLists) {
  for (const [name, colors] of Object.entries(THEMES)) {
    const option = document.createElement("li");
    option.className = "color-option";
    option.setAttribute("role", "option");
    option.dataset.color = name;
    option.style.setProperty("--swatch", name === "Black" ? "#111111" : colors?.accent ?? "#FFD166");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    option.append(swatch, name);
    list.append(option);
  }

  list.addEventListener("click", (event) => {
    const option = event.target.closest(".color-option");
    if (!option) return;
    chooseColor(option.dataset.color);
    if (list === colorMenu) setTimeout(closeColorMenu, 260, true); // long enough to see the check mark move
  });

  // With a mouse, pointing at a color already shows it. Moving away brings back the chosen one.
  list.addEventListener("pointerover", (event) => {
    const option = event.target.closest(".color-option");
    if (option && event.pointerType === "mouse") previewColor(option.dataset.color);
  });
  list.addEventListener("pointerleave", () => previewColor(chosenColor));

  // Arrow keys move through the colors and show each one right away
  list.addEventListener("keydown", (event) => {
    const options = [...list.children];
    const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
    const last = options.length - 1;
    const steps = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -last, End: last };
    if (event.key in steps) {
      event.preventDefault();
      const next = options[Math.min(last, Math.max(0, options.indexOf(document.activeElement) + steps[event.key]))];
      chooseColor(next.dataset.color);
      next.focus({ preventScroll: true });
    } else if (event.key === "Enter" && list !== colorMenu) {
      colorStep.requestSubmit();
    } else if (list === colorMenu && ["Enter", " ", "Escape", "Tab"].includes(event.key)) {
      event.preventDefault();
      closeColorMenu(true);
    }
  });
}

let chosenColor = "Gold";
let shownColor = "Gold"; // differs from the chosen one while pointing at another
function previewColor(name) {
  if (name === shownColor) return;
  shownColor = name;
  setTheme(name);
  prepareStory(); // back to the chosen color: the picture may still need making
}

function markColor(name) {
  chosenColor = name;
  for (const option of document.querySelectorAll(".color-option")) {
    const chosen = option.dataset.color === name;
    option.setAttribute("aria-selected", String(chosen));
    option.tabIndex = chosen ? 0 : -1;
    if (chosen) colorButton.style.setProperty("--swatch", option.style.getPropertyValue("--swatch"));
  }
  colorButton.setAttribute("aria-label", `Change color, now ${name}`);
  colorButton.dataset.color = name;
}
markColor("Gold");

function chooseColor(name) {
  markColor(name);
  previewColor(name);
  prepareStory();
}

const isColorMenuOpen = () => colorButton.getAttribute("aria-expanded") === "true";

function openColorMenu() {
  hideColorHint();
  colorHintNeeded = false; // they found it
  colorButton.setAttribute("aria-expanded", "true");
  colorMenu.inert = false;
  colorMenu.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
}

function closeColorMenu(returnFocus = false) {
  if (!isColorMenuOpen()) return;
  colorButton.setAttribute("aria-expanded", "false");
  if (returnFocus) colorButton.focus({ preventScroll: true });
  colorMenu.inert = true;
  previewColor(chosenColor);
}

// There while aiming and on the final page, but not while the arrow flies
function updateColorCorner() {
  const visible = !popup.open && (shot.phase === "ready" || shot.phase === "finale");
  if (!visible) {
    closeColorMenu();
    hideColorHint();
  }
  colorCorner.hidden = !visible;
}

// "Change color here", for a few seconds once aiming starts
const HINT_SECONDS = 7;
function showColorHint() {
  if (!colorHintNeeded || colorCorner.hidden) return;
  clearTimeout(colorHintTimer);
  colorHint.classList.add("shown");
  colorHintTimer = setTimeout(hideColorHint, HINT_SECONDS * 1000);
}

function hideColorHint() {
  clearTimeout(colorHintTimer);
  colorHint.classList.remove("shown");
}

colorButton.addEventListener("click", () => (isColorMenuOpen() ? closeColorMenu() : openColorMenu()));

// A tap anywhere else closes it
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest("#color-corner")) closeColorMenu();
});
onScreenChange(() => closeColorMenu());

// The name is written: show the other words, then the buttons and the footer
function showWords() {
  if (!finale.classList.contains("lit")) inviteTimer = setTimeout(showInvite, INVITE_WAITS);
  finale.classList.add("lit");
  actions.classList.add("shown");
  prepareStory(1200); // after the words have faded in, so nothing stutters
}

document.getElementById("replay").addEventListener("click", () => {
  resetShot();
  stageTitle.focus({ preventScroll: true });
});

// ---------- Footer ----------

if (LINKTREE_URL) {
  const allLinks = document.getElementById("all-links");
  allLinks.href = LINKTREE_URL;
  allLinks.hidden = false;
}

// ---------- Share ----------

const shareStatus = document.getElementById("share-status");
let shareStatusTimer = 0;

// Only the general link: never the name, the resolution or anything else from the address
function getShareLink() {
  if (SITE_URL) return SITE_URL;
  const link = new URL(window.location.href);
  link.search = "";
  link.hash = "";
  return link.href;
}

function showShareStatus(text, seconds = 2.5) {
  clearTimeout(shareStatusTimer);
  shareStatus.textContent = text;
  shareStatus.classList.add("shown");
  shareStatusTimer = setTimeout(hideShareStatus, seconds * 1000);
}

// Also empties it once it has faded, because a link shown to copy by hand can have a name in it
function hideShareStatus() {
  clearTimeout(shareStatusTimer);
  shareStatus.classList.remove("shown");
  shareStatusTimer = setTimeout(() => { shareStatus.textContent = ""; }, 300);
}

// The older way to copy, for browsers that don't allow the newer one
function copyWithSelection(text) {
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true; // no keyboard pops up on phones
  box.className = "sr-only";
  const focused = document.activeElement;
  document.body.append(box);
  box.focus({ preventScroll: true });
  box.setSelectionRange(0, text.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    // stays false
  }
  box.remove();
  focused?.focus({ preventScroll: true });
  return copied;
}

async function copyLink(link) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(link);
    copied = true;
  } catch {
    copied = copyWithSelection(link);
  }
  if (copied) showShareStatus("Link copied!");
  else showShareStatus(`Copy this link: ${link}`, 12); // can be selected by hand
}

// Opens the device's share menu, or copies the link if there is none. If they close the
// menu without sending, the window stays open so they can try again.
async function sendLink(link) {
  const message = { text: SHARE_MESSAGE, url: link };
  if (navigator.share && (!navigator.canShare || navigator.canShare(message))) {
    try {
      await navigator.share(message);
      sharePopup.close();
      return;
    } catch (error) {
      // AbortError: they closed the share menu. InvalidStateError: it is already open.
      if (error.name === "AbortError" || error.name === "InvalidStateError") return;
    }
  }
  await closeAndCopy(link);
}

// Closes the window first, so "Link copied!" isn't hidden behind it
function closeAndCopy(link) {
  sharePopup.close();
  return copyLink(link);
}

// ---------- Share window: "Send to a friend", "Share to Story" or "Share link" ----------

const sharePopup = document.getElementById("share-popup");
const shareChoice = document.getElementById("share-choice");
const friendStep = document.getElementById("friend-step");
const friendInput = document.getElementById("friend-input");
const friendError = document.getElementById("friend-error");

function showShareStep(step) {
  shareChoice.hidden = step !== shareChoice;
  friendStep.hidden = step !== friendStep;
  sharePopup.setAttribute("aria-labelledby", step.querySelector("h2").id);
}

function clearFriendError() {
  friendError.textContent = "";
  friendInput.removeAttribute("aria-invalid");
}

// The link for the name in the box, or "" (with a message) if there is none. The name only
// goes into the link: it is never saved, and the launch counter only ever gets "friend".
function getFriendLink() {
  const name = cleanName(friendInput.value);
  if (name) return `${getShareLink().replace(/[^/]*$/, "")}wish/?to=${encodeURIComponent(name)}&id=friend`;
  friendError.textContent = "Please enter a name";
  friendInput.setAttribute("aria-invalid", "true");
  friendInput.focus();
  return "";
}

document.getElementById("share").addEventListener("click", () => {
  hideShareStatus();
  showShareStep(shareChoice);
  sharePopup.showModal();
  document.getElementById("share-friend").focus();
});

document.getElementById("share-general").addEventListener("click", () => sendLink(getShareLink()));

document.getElementById("share-friend").addEventListener("click", () => {
  showShareStep(friendStep);
  friendInput.focus();
});

friendInput.addEventListener("input", clearFriendError);

friendStep.addEventListener("submit", (event) => {
  event.preventDefault(); // stay on this page
  const link = getFriendLink();
  if (link) closeAndCopy(link); // always copies, so it always says "Link copied!"
});

// Closes with the X, a tap outside, or Esc (built in). The name is forgotten right away.
sharePopup.addEventListener("click", (event) => {
  if (event.target === sharePopup || event.target.closest(".share-close")) sharePopup.close();
});
sharePopup.addEventListener("close", () => {
  friendInput.value = "";
  clearFriendError();
});

// ---------- Share to Story: a picture of the final page ----------

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;
const STORY_EDGE = 250; // pixels kept free of text at the top and bottom: Instagram's own buttons go there
const STORY_NAME_FONT = '"Pesta Tahun Baru", "Cinzel Decorative", serif';
const STORY_HANDLE = "@akpursuitsofficial";
const STORY_STARS = Array.from({ length: 110 }, () => ({ x: random(0, 1), y: random(0, 0.75), size: random(1.5, 4.5), glow: random(0.35, 0.95) }));
// Fully open fireworks around the words, clear of "2027". In pixels; colors are from FIREWORK_COLORS.
const STORY_FIREWORKS = [
  { x: 180, y: 135, size: 150, colors: [1, 2] },
  { x: 895, y: 130, size: 155, colors: [3, 0] },
  { x: 540, y: 120, size: 105, colors: [4, 2] },
  { x: 120, y: 1075, size: 165, colors: [4, 0] },
  { x: 965, y: 1060, size: 165, colors: [1, 3] },
];
const STORY_YEAR = { x: 540, y: 405, size: 345 }; // size: half its width
const storyButtons = document.querySelectorAll(".share-story");
const story = { key: "", file: null, timer: 0 };

// Splits the name over one or two lines, whichever lets it be bigger
function fitStoryName(context, name, maxWidth, maxSize) {
  context.font = `100px ${STORY_NAME_FONT}`;
  const fit = (lines) => {
    const widest = Math.max(...lines.map((line) => context.measureText(line).width));
    return { lines, size: Math.min(lines.length > 1 ? maxSize * 0.8 : maxSize, (maxWidth / widest) * 100) };
  };
  const parts = name.split(" ");
  const choices = [fit([name])];
  for (let i = 1; i < parts.length; i++) choices.push(fit([parts.slice(0, i).join(" "), parts.slice(i).join(" ")]));
  let best = choices.reduce((a, b) => (b.size > a.size ? b : a));
  if (best.size < 90) { // one very long word: break it in the middle
    const letters = splitLetters(name);
    const middle = Math.ceil(letters.length / 2);
    best = fit([letters.slice(0, middle).join("").trim(), letters.slice(middle).join("").trim()]);
  }
  return best;
}

// A firework at its fullest, like a photo of one: rays that brighten towards a shining tip
function paintStoryFirework(context, { x, y, size, colors }) {
  const [main, second] = colors.map((i) => FIREWORK_COLORS[i]);
  const glow = context.createRadialGradient(x, y, 0, x, y, size * 1.3);
  glow.addColorStop(0, `rgb(${main} / 0.3)`);
  glow.addColorStop(1, `rgb(${main} / 0)`);
  context.fillStyle = glow;
  context.fillRect(x - size * 1.3, y - size * 1.3, size * 2.6, size * 2.6);

  context.lineCap = "round";
  for (const [reach, count, color] of [[1, 28, main], [0.66, 20, second], [0.34, 12, main]]) {
    const end = size * reach;
    const ray = context.createRadialGradient(x, y, end * 0.25, x, y, end);
    ray.addColorStop(0, `rgb(${color} / 0)`);
    ray.addColorStop(1, `rgb(${color})`);
    context.strokeStyle = ray;
    context.fillStyle = `rgb(${color})`;
    context.lineWidth = Math.max(2.5, size * 0.02);
    for (let i = 0; i < count; i++) {
      const angle = ((i + reach) / count) * Math.PI * 2;
      const tipX = x + Math.cos(angle) * end;
      const tipY = y + Math.sin(angle) * end + end * 0.06; // just starting to fall
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + Math.cos(angle) * end * 0.6, y + Math.sin(angle) * end * 0.6, tipX, tipY);
      context.stroke();
      if (i % 2) {
        context.beginPath();
        context.arc(tipX, tipY, size * 0.022, 0, Math.PI * 2);
        context.fill();
      } else drawSparkle(context, tipX, tipY, size * 0.07);
    }
  }
}

// "2027" in round, still sparks, so it reads clearly
function paintStoryYear(context) {
  const { x, y, size } = STORY_YEAR;
  const [gold] = FIREWORK_COLORS;
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, size * 1.25);
  glow.addColorStop(0, `rgb(${gold} / 0.28)`);
  glow.addColorStop(1, `rgb(${gold} / 0)`);
  context.save();
  context.translate(x, y);
  context.save();
  context.scale(1, 0.36);
  context.fillStyle = glow;
  context.fillRect(-size * 1.25, -size * 1.25, size * 2.5, size * 2.5);
  context.restore();
  context.shadowColor = `rgb(${gold})`;
  context.shadowBlur = 14;
  [gold, yearGlow].forEach((color, group) => {
    context.fillStyle = `rgb(${color})`;
    context.beginPath();
    getYearSparks().forEach((spark, i) => {
      if (i % 2 !== group) return;
      context.moveTo(spark.x * size + size * 0.0175, spark.y * size);
      context.arc(spark.x * size, spark.y * size, size * 0.0175, 0, Math.PI * 2);
    });
    context.fill();
  });
  context.restore();
}

// Borrows the code that draws the final page, for a moment, to draw a 1080 x 1920 one.
// Nothing here waits, so the real page never gets to draw in between.
function paintStory() {
  const canvas = makeCanvas(STORY_WIDTH, STORY_HEIGHT);
  const context = canvas.getContext("2d");
  const zoom = STORY_WIDTH / 390; // drawn like a phone screen, then enlarged
  context.fillStyle = NAVY;
  context.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  context.fillStyle = SNOW_COLOR;
  for (const star of STORY_STARS) {
    const besideYear = Math.abs(star.x * STORY_WIDTH - STORY_YEAR.x) > STORY_YEAR.size + 20;
    if (!besideYear && Math.abs(star.y * STORY_HEIGHT - STORY_YEAR.y) < 130) continue; // keeps "2027" clean
    context.globalAlpha = star.glow;
    context.beginPath();
    context.arc(star.x * STORY_WIDTH, star.y * STORY_HEIGHT, star.size, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  STORY_FIREWORKS.forEach((firework) => paintStoryFirework(context, firework));
  paintStoryYear(context);

  const before = { scene, layout, rockets: fireworks.rockets, bursts: fireworks.bursts };
  context.save();
  context.scale(zoom, zoom);
  try {
    scene = context;
    layout = getLayout({ width: 390, height: STORY_HEIGHT / zoom, w: 350, h: 480, top: 60 });
    fireworks.rockets = [];
    fireworks.bursts = [];
    drawWorld("sky"); // the trees and snow, in front of the picture's own fireworks
  } finally {
    ({ scene, layout } = before);
    fireworks.rockets = before.rockets;
    fireworks.bursts = before.bursts;
    context.restore();
  }

  paintStoryWords(context);
  return canvas;
}

function paintStoryWords(context) {
  const middle = STORY_WIDTH / 2;
  const maxWidth = 940;
  const { lines, size } = fitStoryName(context, guest.name, maxWidth, 300);
  const greetingFont = (pixels) => `700 ${pixels}px "Cinzel Decorative", serif`;
  const greeting = ["Happy New Year ", "2027!"];
  context.font = greetingFont(100);
  const greetingSize = Math.min(84, (maxWidth / context.measureText(greeting.join("")).width) * 100);
  context.font = greetingFont(greetingSize);
  const greetingWidths = greeting.map((text) => context.measureText(text).width);
  const greetingWidth = greetingWidths[0] + greetingWidths[1];

  // Name and greeting together, centered between the "2027" firework and the treetops
  const nameTop = size * 0.32; // room for the stars above the letters
  const total = nameTop + lines.length * size * 1.1 + greetingSize * 1.5;
  const top = 800 - total / 2;

  // The same dark, soft-edged panel as on the page
  context.font = `${size}px ${STORY_NAME_FONT}`;
  const panelWidth = Math.max(greetingWidth, ...lines.map((line) => context.measureText(line).width));
  const navy = tint("11 21 48");
  context.save();
  context.fillStyle = `rgb(${navy} / 0.8)`;
  context.shadowColor = `rgb(${navy})`;
  context.shadowBlur = 90;
  context.beginPath();
  context.roundRect(middle - panelWidth / 2, top, panelWidth, total, 100);
  context.fill();
  context.restore();

  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillStyle = SNOW_COLOR;
  context.shadowColor = `rgb(${tint("143 216 255")} / 0.6)`;
  context.shadowBlur = size * 0.3;
  lines.forEach((line, i) => context.fillText(line, middle, top + nameTop + (i + 0.82) * size * 1.1));

  context.font = greetingFont(greetingSize);
  context.textAlign = "left";
  context.shadowColor = `rgb(${navy})`;
  context.shadowBlur = greetingSize * 0.4;
  const greetingY = top + total - greetingSize * 0.35;
  context.fillText(greeting[0], middle - greetingWidth / 2, greetingY);
  context.fillStyle = GOLD;
  context.fillText(greeting[1], middle - greetingWidth / 2 + greetingWidths[0], greetingY);

  // The handle, on a dark label so it stays readable over the snow
  context.shadowBlur = 0;
  context.font = "700 46px Quicksand, sans-serif";
  const handleWidth = context.measureText(STORY_HANDLE).width + 72;
  const handleBottom = STORY_HEIGHT - STORY_EDGE - 20;
  context.fillStyle = `rgb(${navy} / 0.85)`;
  context.beginPath();
  context.roundRect(middle - handleWidth / 2, handleBottom - 88, handleWidth, 88, 44);
  context.fill();
  context.fillStyle = GOLD;
  context.textAlign = "center";
  context.fillText(STORY_HANDLE, middle, handleBottom - 29);
}

// Makes the picture ahead of time, because the share menu only opens right after a tap.
// A change of name or color throws the old one away at once.
function prepareStory(wait = 400) {
  if (!finale.classList.contains("lit") || shownColor !== chosenColor) return;
  const key = `${chosenColor} ${guest.name}`;
  if (key === story.key) return; // ready, or on its way
  Object.assign(story, { key, file: null });
  for (const button of storyButtons) button.disabled = true;
  clearTimeout(story.timer);
  story.timer = setTimeout(makeStory, wait, key);
}

async function makeStory(key) {
  await Promise.allSettled([
    document.fonts.load('100px "Pesta Tahun Baru"', guest.name),
    document.fonts.load('700 100px "Cinzel Decorative"', "Happy New Year 2027!"),
    document.fonts.load("700 100px Quicksand", STORY_HANDLE),
  ]);
  // Replayed, or pointing at another color, meanwhile: it is made the next time around
  if (key !== story.key) return;
  if (!finale.classList.contains("lit") || shownColor !== chosenColor) {
    story.key = "";
    return;
  }
  const blob = await new Promise((done) => paintStory().toBlob(done, "image/png"));
  if (key !== story.key || !blob) return;
  story.file = new File([blob], "happy-new-year-2027.png", { type: "image/png" });
  for (const button of storyButtons) button.disabled = false;
}

// Shares only the picture, so Instagram can show up in the share menu. Closing the menu
// changes nothing. Where files can't be shared, the picture is downloaded.
async function shareStory() {
  const { file } = story;
  if (!file) return;
  const message = { files: [file] };
  if (navigator.share && navigator.canShare?.(message)) {
    try {
      await navigator.share(message);
      sharePopup.close();
      closeInvite();
      return;
    } catch (error) {
      // AbortError: they closed the share menu. InvalidStateError: it is already open.
      if (error.name === "AbortError" || error.name === "InvalidStateError") return;
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  sharePopup.close();
  closeInvite();
  showShareStatus("Add this to your Instagram Story", 6);
}

for (const button of storyButtons) button.addEventListener("click", shareStory);

// ---------- "Share your 2027": a small message above the buttons ----------

const INVITE_WAITS = 4000; // milliseconds after the name is written
const invite = document.getElementById("story-invite");
let inviteClosed = false; // once closed, it stays away until the page is reloaded
let inviteTimer = 0;

// Picks the first shape that leaves the name, greeting and resolution uncovered
function placeInvite() {
  const box = words.getBoundingClientRect();
  const middle = box.left + box.width / 2;
  const gap = 4;
  for (const shape of ["stack", "row", "side", "small"]) {
    invite.dataset.shape = shape;
    const { left, right, top } = invite.getBoundingClientRect();
    const beside = right + gap <= middle - wordsWidth / 2 || left - gap >= middle + wordsWidth / 2;
    if (left >= 0 && top >= gap && (beside || top >= box.bottom + gap)) return true;
  }
  return false; // no room at all: the Share button still has it
}

function showInvite() {
  if (inviteClosed || !finale.classList.contains("lit")) return;
  invite.classList.toggle("shown", placeInvite());
}

function hideInvite() {
  clearTimeout(inviteTimer);
  invite.classList.remove("shown");
}

function closeInvite() {
  inviteClosed = true;
  hideInvite();
}

document.getElementById("invite-close").addEventListener("click", () => {
  closeInvite();
  document.getElementById("share").focus({ preventScroll: true });
});
onScreenChange(() => {
  if (invite.classList.contains("shown")) showInvite();
});

// ---------- Sparkler writing: draws the name one letter at a time ----------

const writerCanvas = document.getElementById("writer");
const pen = writerCanvas.getContext("2d");
const PEN_ARRIVES = 0.4; // seconds for the arrow to fly to the first letter
const VANISH_FLIES = 0.45; // after the last letter, the arrow flies to a clear spot...
const VANISH_BURSTS = 0.95; // ...glows brighter and brighter, then bursts and is gone
const YEAR_WAITS = 0.75; // seconds of empty sky, so it's clear that the arrow is gone
const PEN_ANGLE = 2.2; // held like a pen: pointing down and to the left
const writer = { active: false, done: false, gone: false, time: 0, letters: [], sparks: [], spot: { x: 0, y: 0 }, owed: 0 };

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

// Splits text into whole letters, keeping accents and emoji in one piece
function splitLetters(text) {
  if (!Intl.Segmenter) return Array.from(text);
  return Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
}

// Thins a shape to a line one cell wide (the Zhang-Suen method): the route a
// pen would take through the middle of each stroke
function thin(cells, columns, rows) {
  const around = [-columns, -columns + 1, 1, columns + 1, columns, columns - 1, -1, -columns - 1];
  let changed = true;
  while (changed) {
    changed = false;
    for (const pass of [0, 1]) {
      const remove = [];
      for (let i = columns; i < columns * (rows - 1); i++) {
        if (!cells[i]) continue;
        const n = around.map((step) => cells[i + step]);
        const filled = n.reduce((sum, cell) => sum + cell, 0);
        if (filled < 2 || filled > 6) continue;
        let edges = 0;
        for (let k = 0; k < 8; k++) if (!n[k] && n[(k + 1) % 8]) edges++;
        if (edges !== 1) continue;
        const [up, , right, , down, , left] = n;
        const keep = pass === 0
          ? (up && right && down) || (right && down && left)
          : (up && right && left) || (up && down && left);
        if (!keep) remove.push(i);
      }
      for (const i of remove) cells[i] = 0;
      if (remove.length) changed = true;
    }
  }
}

// Removes small loose shapes, such as the font's stars: those pop in afterwards
function keepBigShapes(cells, columns) {
  const seen = new Uint8Array(cells.length);
  const shapes = [];
  for (let start = 0; start < cells.length; start++) {
    if (!cells[start] || seen[start]) continue;
    const shape = [start];
    seen[start] = 1;
    for (let k = 0; k < shape.length; k++) {
      for (const dy of [-columns, 0, columns]) {
        for (const dx of [-1, 0, 1]) {
          const next = shape[k] + dy + dx;
          if (cells[next] && !seen[next]) {
            seen[next] = 1;
            shape.push(next);
          }
        }
      }
    }
    shapes.push(shape);
  }
  const biggest = Math.max(0, ...shapes.map((shape) => shape.length));
  for (const shape of shapes) {
    if (shape.length < biggest * 0.25) for (const i of shape) cells[i] = 0;
  }
}

// Walks along the thin line, carrying straight on wherever strokes cross
function trace(cells, columns) {
  const near = [-columns - 1, -columns, -columns + 1, -1, 1, columns - 1, columns, columns + 1];
  const toPoint = (i) => ({ x: i % columns, y: Math.floor(i / columns) });
  const left = new Set();
  cells.forEach((cell, i) => cell && left.add(i));
  const path = [];

  while (left.size) {
    // Start at a loose end if there is one, as close to the top left as possible
    let start = -1;
    let best = Infinity;
    for (const i of left) {
      const ends = near.filter((step) => left.has(i + step)).length === 1;
      const { x, y } = toPoint(i);
      const score = x + y + (ends ? 0 : 1000);
      if (score < best) [start, best] = [i, score];
    }

    const waiting = [[start, 0, 0]];
    while (waiting.length) {
      const [i, fromX, fromY] = waiting.pop();
      if (!left.delete(i)) continue;
      const point = toPoint(i);
      path.push(point);
      near.filter((step) => left.has(i + step))
        .map((step) => {
          const next = toPoint(i + step);
          const dx = next.x - point.x;
          const dy = next.y - point.y;
          return { i: i + step, dx, dy, straight: (dx * fromX + dy * fromY) / Math.hypot(dx, dy) };
        })
        .sort((a, b) => a.straight - b.straight) // the straightest is taken first
        .forEach(({ i: next, dx, dy }) => waiting.push([next, mix(fromX, dx, 0.35), mix(fromY, dy, 0.35)]));
    }
  }
  return path;
}

// Finds the pen's route for one letter. "box" is in the ink canvas's own pixels.
function getPenPath(ink, box) {
  const rows = 64;
  const zoom = (rows - 4) / box.h;
  const columns = Math.ceil(box.w * zoom) + 4;
  const small = makeCanvas(columns, rows);
  const context = small.getContext("2d", { willReadFrequently: true });
  context.drawImage(ink, box.x, box.y, box.w, box.h, 2, 2, box.w * zoom, box.h * zoom);
  const { data } = context.getImageData(0, 0, columns, rows);
  const cells = new Uint8Array(columns * rows);
  for (let i = 0; i < cells.length; i++) {
    const x = i % columns;
    const y = Math.floor(i / columns);
    const inside = x > 0 && y > 0 && x < columns - 1 && y < rows - 1;
    if (inside && data[i * 4 + 3] > 110) cells[i] = 1;
  }

  keepBigShapes(cells, columns);
  const area = cells.reduce((sum, cell) => sum + cell, 0);
  thin(cells, columns, rows);
  let path = trace(cells, columns);
  if (path.length === 0) path = [{ x: columns * 0.3, y: rows / 2 }, { x: columns * 0.7, y: rows / 2 }];
  return {
    path: path.map(({ x, y }) => ({ x: box.x + (x - 1.5) / zoom, y: box.y + (y - 1.5) / zoom })),
    brush: ((area / path.length) * 0.85 + 1.5) / zoom, // wide enough to fill the stroke
  };
}

// Draws the whole name out of sight, exactly where the real text sits
function prepareWriter() {
  const area = finale.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  writerCanvas.width = Math.round(area.width * scale);
  writerCanvas.height = Math.round(area.height * scale);
  writerCanvas.style.height = `${area.height}px`;

  const style = getComputedStyle(finaleName);
  const fontSize = parseFloat(style.fontSize);
  const node = finaleName.firstChild;
  const text = node.data;
  const pad = fontSize * 0.2;

  // Measure every letter, grouped into lines
  const lines = [];
  let index = 0;
  for (const letter of splitLetters(text)) {
    const measure = document.createRange();
    measure.setStart(node, index);
    measure.setEnd(node, index + letter.length);
    const rect = measure.getBoundingClientRect();
    const item = {
      letter, from: index, to: index + letter.length,
      left: rect.left - area.left, right: rect.right - area.left,
      top: rect.top - area.top, bottom: rect.bottom - area.top,
    };
    index += letter.length;
    if (!letter.trim()) continue;
    const line = lines.at(-1);
    if (line && Math.abs(line[0].top - item.top) < fontSize * 0.4) line.push(item);
    else lines.push([item]);
  }

  const boxes = lines.flat();
  const originX = Math.min(...boxes.map((item) => item.left)) - pad;
  const originY = Math.min(...boxes.map((item) => item.top)) - pad;
  const totalWidth = Math.max(...boxes.map((item) => item.right)) + pad - originX;
  const totalHeight = Math.max(...boxes.map((item) => item.bottom)) + pad - originY;

  const letters = [];
  lines.forEach((line, row) => {
    const ink = makeCanvas(totalWidth * scale, totalHeight * scale);
    const context = ink.getContext("2d");
    context.scale(scale, scale);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.fillStyle = tint("#FFE9B8"); // warm, as if still glowing
    const lineText = text.slice(line[0].from, line.at(-1).to);
    const { fontBoundingBoxAscent } = context.measureText(lineText);
    const lineLeft = Math.min(...line.map((item) => item.left));
    context.fillText(lineText, lineLeft - originX, line[0].top + fontBoundingBoxAscent - originY);

    // Lines share the space between them, and so do neighboring letters
    const top = row === 0 ? line[0].top - pad : (line[0].top + lines[row - 1][0].bottom) / 2;
    const bottom = row === lines.length - 1 ? line[0].bottom + pad : (line[0].bottom + lines[row + 1][0].top) / 2;
    const lineRight = Math.max(...line.map((item) => item.right));
    for (const item of line) {
      const left = item.left === lineLeft ? item.left - pad : item.left;
      const right = item.right === lineRight ? item.right + pad : item.right;
      const x = Math.round((left - originX) * scale);
      const y = Math.round((top - originY) * scale);
      const box = {
        x, y,
        w: Math.max(1, Math.round((right - originX) * scale) - x),
        h: Math.max(1, Math.round((bottom - originY) * scale) - y),
      };
      letters.push({ ink, box, ...getPenPath(ink, box), drawn: 0, finished: false });
    }
  });

  Object.assign(writer, {
    active: true, done: false, gone: false, sinceDone: 0, time: 0, letters, sparks: [], owed: 0, scale, originX, originY,
    size: fontSize / 100,
    slot: Math.min(0.24, 2.2 / letters.length), // seconds per letter; long names go faster
    written: makeCanvas(totalWidth * scale, totalHeight * scale),
    spot: getLighterSpot(1), // where the arrow ends its round
  });
  writer.start = { ...writer.spot };
}

const toScreen = ({ x, y }) => ({ x: x / writer.scale + writer.originX, y: y / writer.scale + writer.originY });

// Copies part of the finished ink: around the given points, or the whole letter
function reveal({ ink, box, brush }, points) {
  const context = writer.written.getContext("2d");
  context.save();
  context.beginPath();
  context.rect(box.x, box.y, box.w, box.h);
  context.clip();
  if (points) {
    context.beginPath();
    for (const { x, y } of points) {
      context.moveTo(x + brush, y);
      context.arc(x, y, brush, 0, Math.PI * 2);
    }
    context.clip();
  }
  context.globalCompositeOperation = "copy";
  context.drawImage(ink, 0, 0);
  context.restore();
}

function addSpark(point, push, life) {
  const angle = random(0, Math.PI * 2);
  const speed = random(0.15, 1) * push * writer.size;
  writer.sparks.push({
    x: point.x, y: point.y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    age: 0, life: random(0.4, 1) * life,
    size: random(2.5, 8) * Math.max(0.6, writer.size),
    color: pick(SPARKLE_COLORS),
  });
}

function updateWriter(seconds) {
  if (!writer.active) return;
  writer.time += seconds;
  const { letters, slot, start } = writer;
  const before = { ...writer.spot };
  const writing = writer.time - PEN_ARRIVES;

  if (writing < 0) {
    // Swoop from the bullseye to where the first letter starts
    const first = toScreen(letters[0].path[0]);
    const amount = smooth(writer.time / PEN_ARRIVES);
    writer.spot = {
      x: mix(start.x, first.x, amount),
      y: mix(start.y, first.y, amount) - Math.sin(amount * Math.PI) * 50 * writer.size,
    };
  } else if (!writer.done) {
    if (writing - seconds < 0) startScratch(); // the tip just touched the first letter
    const current = Math.min(letters.length - 1, Math.floor(writing / slot));
    for (let i = 0; i <= current; i++) {
      const letter = letters[i];
      if (letter.finished) continue;
      // The first part of each turn is the hop over from the letter before
      const turn = clamp01((writing - i * slot) / slot);
      const amount = clamp01((turn - 0.15) / 0.8);
      const reach = Math.ceil(amount * letter.path.length);
      if (reach > letter.drawn) {
        reveal(letter, letter.path.slice(Math.max(0, letter.drawn - 1), reach));
        letter.drawn = reach;
        writer.spot = toScreen(letter.path[reach - 1]);
      } else if (i > 0 && amount === 0) {
        const from = toScreen(letters[i - 1].path.at(-1));
        const to = toScreen(letter.path[0]);
        writer.spot = { x: mix(from.x, to.x, turn / 0.15), y: mix(from.y, to.y, turn / 0.15) };
      }
      if (turn >= 0.95) {
        // Letter done: its little stars pop in with a sparkle
        reveal(letter);
        letter.finished = true;
        const middle = toScreen({ x: letter.box.x + letter.box.w / 2, y: letter.box.y + letter.box.h * 0.4 });
        for (let k = 0; k < 14; k++) addSpark(middle, 190, 0.8);
      }
    }
    const part = (writing % slot) / slot; // how far into this letter's turn
    updateScratch(part > 0.15 && part < 0.95, writer.spot.x - before.x, writer.spot.y - before.y);
    if (letters.every((letter) => letter.finished)) {
      writer.done = true;
      writer.sinceDone = 0;
      writer.from = { ...writer.spot };
      // Open sky, on the right because that is where the name ends
      const sky = getYearSky();
      writer.sky = { x: Math.max(sky.x, 1 - sky.x) * layout.width, y: sky.y * layout.height };
      stopScratch();
    }
  } else if (!writer.gone) {
    updateVanish(seconds);
  } else {
    writer.sinceDone += seconds;
  }

  if (!writer.done) {
    writer.owed += 600 * seconds;
    const count = Math.floor(writer.owed);
    writer.owed -= count;
    for (let i = 0; i < count; i++) {
      const amount = Math.random();
      const point = { x: mix(before.x, writer.spot.x, amount), y: mix(before.y, writer.spot.y, amount) };
      // Most fly off the tip like a sparkler; some hang along the line
      addSpark(point, i % 4 ? 170 : 16, i % 4 ? 0.6 : 1.3);
    }
  }
  for (const spark of writer.sparks) {
    spark.age += seconds;
    spark.x += spark.vx * seconds;
    spark.y += spark.vy * seconds;
    spark.vy += 130 * writer.size * seconds; // fall
  }
  writer.sparks = writer.sparks.filter((spark) => spark.age < spark.life);
  drawWriter();
  if (writer.gone && writer.sparks.length === 0 && writer.sinceDone > VANISH_BURSTS + 1 && shot.finaleTime > fireworks.nextLaunch) writer.active = false;
}

// Its work done, the arrow flies up, glows white-hot, and bursts into sparks
function updateVanish(seconds) {
  const { from, sky } = writer;
  const unit = getSkyUnit();
  writer.sinceDone += seconds;
  const amount = smooth(writer.sinceDone / VANISH_FLIES);
  writer.spot = {
    x: mix(from.x, sky.x, amount),
    y: mix(from.y, sky.y - 45 * unit, amount) - Math.sin(amount * Math.PI) * 30 * unit,
  };
  if (writer.sinceDone < VANISH_BURSTS) {
    addSpark(writer.spot, 120, 0.5);
    return;
  }

  writer.gone = true;
  showWords(); // the real text takes over, and the other words appear
  playSimple("vanish", 1, 0.9);
  const burst = (x, y, slowest, fastest, life, size) => {
    const angle = random(0, Math.PI * 2);
    const speed = random(slowest, fastest) * unit;
    writer.sparks.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      age: 0, life: random(0.6, 1) * life, size: size * unit, color: pick(SPARKLE_COLORS),
    });
  };
  for (let i = 0; i < 110; i++) burst(sky.x, sky.y, 60, unit > 1.4 ? 220 : 330, 1.1, random(5, 13));
  // The arrow itself crumbles: sparks all along where it was, drifting down
  for (let i = 0; i < 70; i++) burst(sky.x, sky.y + mix(-45, 75, i / 70) * unit, 2, 28, 1.5, random(4, 9));
  // An empty moment first, then "2027" goes up
  fireworks.untilYear = 1;
  fireworks.nextLaunch = shot.finaleTime + YEAR_WAITS;
  fireworks.volley = 4;
}

// The flash and the ring of the arrow's burst
function drawVanish() {
  const age = writer.sinceDone - VANISH_BURSTS;
  if (age > 0.7) return;
  const { sky } = writer;
  const unit = Math.min(getSkyUnit(), 1.4); // stays clear of the name on big screens
  const spread = 1 - (1 - age / 0.7) ** 3;
  const left = (1 - age / 0.7) ** 1.5;
  const radius = 150 * unit;
  const flash = pen.createRadialGradient(sky.x, sky.y, 0, sky.x, sky.y, radius);
  flash.addColorStop(0, `rgb(${tint("255 252 235")} / ${left})`);
  flash.addColorStop(0.25, `rgb(${tint("255 214 120")} / ${0.7 * left})`);
  flash.addColorStop(1, `rgb(${tint("255 168 66")} / 0)`);
  pen.fillStyle = flash;
  pen.fillRect(sky.x - radius, sky.y - radius, radius * 2, radius * 2);
  pen.strokeStyle = `rgb(${tint("255 233 184")} / ${left})`;
  pen.lineWidth = 5 * unit * left;
  pen.beginPath();
  pen.arc(sky.x, sky.y, mix(10, 140, spread) * unit, 0, Math.PI * 2);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const [near, far] = [mix(15, 150, spread) * unit, mix(40, 185, spread) * unit];
    pen.moveTo(sky.x + Math.cos(angle) * near, sky.y + Math.sin(angle) * near);
    pen.lineTo(sky.x + Math.cos(angle) * far, sky.y + Math.sin(angle) * far);
  }
  pen.stroke();
}

function drawWriter() {
  const { scale, written, originX, originY, sparks, spot, size, done, gone, sinceDone } = writer;
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.clearRect(0, 0, writerCanvas.width, writerCanvas.height);
  pen.drawImage(written, originX, originY, written.width / scale, written.height / scale);

  pen.globalCompositeOperation = "lighter";
  for (const spark of sparks) {
    const left = 1 - spark.age / spark.life;
    pen.globalAlpha = left;
    pen.fillStyle = spark.color;
    drawSparkle(pen, spark.x, spark.y, spark.size * left);
  }
  pen.globalAlpha = 1;
  if (gone) drawVanish();
  else {
    // The arrow itself does the writing, held like a pen
    const unit = getSkyUnit();
    const turned = smooth(writer.time / PEN_ARRIVES);
    const rising = done ? smooth(sinceDone / VANISH_FLIES) : 0; // turns to point straight up
    const heat = done ? clamp01((sinceDone - VANISH_FLIES) / (VANISH_BURSTS - VANISH_FLIES)) : 0;
    const writingAngle = mix(getLighterAngle(1), PEN_ANGLE + Math.sin(writer.time * 13) * 0.07, turned);
    const angle = mix(writingAngle, Math.PI * 1.5, rising) + Math.sin(writer.time * 80) * 0.05 * heat;
    const sceneBefore = scene;
    scene = pen;
    scene.globalCompositeOperation = "source-over";
    paintArrowAt(spot, angle, mix(84, 120, turned) * unit, unit * mix(1, 1.35, turned));
    scene.globalCompositeOperation = "lighter";
    scene = sceneBefore;

    // The burning tip, flickering. Before the burst it grows until it covers the arrow.
    const radius = mix(Math.max(16, 40 * size), 105 * unit, heat) * random(0.85, 1.12);
    const middle = { x: spot.x, y: spot.y + 45 * unit * heat };
    const glow = pen.createRadialGradient(middle.x, middle.y, 0, middle.x, middle.y, radius);
    glow.addColorStop(0, `rgb(${tint("255 255 240")} / 1)`);
    glow.addColorStop(0.18, `rgb(${tint("255 220 130")} / 0.9)`);
    glow.addColorStop(1, `rgb(${tint("255 168 66")} / 0)`);
    pen.fillStyle = glow;
    pen.fillRect(middle.x - radius, middle.y - radius, radius * 2, radius * 2);
  }
  pen.globalCompositeOperation = "source-over";
}

// If the screen changes mid-word, skip straight to the finished name
function finishWriting() {
  if (!writer.active) return;
  writer.active = false;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, writerCanvas.width, writerCanvas.height);
  stopScratch();
  if (!writer.gone) {
    writer.done = true;
    writer.gone = true;
    fireworks.nextLaunch = shot.finaleTime + 0.1;
    fireworks.volley = 3;
  }
  showWords();
}

// ---------- Start ----------

const params = new URLSearchParams(window.location.search);
setGuestName(params.get("to"));

personalLink = Boolean(guest.name);
if (personalLink) {
  showStep(resolutionStep); // personal link: we already know the name
  document.getElementById("resolution-title").focus();
} else {
  showStep(nameStep);
}

// ---------- Design preview (?preview): jump between views, filled in ----------

if (params.has("preview")) {
  const bar = document.getElementById("preview-bar");
  bar.hidden = false;
  document.body.classList.add("previewing");

  const showView = (view) => {
    if (!guest.name) setGuestName("Ainesh");
    nameInput.value = guest.name;
    resolutionInput.value = "Read one book every month";

    personalLink = view === "personal";
    resetShot();
    if (view === "finale") {
      guest.resolution = resolutionInput.value;
      popup.close();
      Object.assign(shot, { aim: { x: 0, y: 0 }, aligned: true, pull: 1, progress: 1, sinceHit: 2 });
      startFinale();
    } else if (view === "canvas") popup.close();
    else showStep({ name: nameStep, color: colorStep }[view] ?? resolutionStep);
    syncBar();
  };

  // Only things inside an open popup can be clicked, so the bar moves with it
  const syncBar = () => {
    (popup.open ? popup : document.body).append(bar);
    const landed = shot.phase === "finale" ? "finale" : "canvas";
    const current = !popup.open ? landed : !nameStep.hidden ? "name" : !colorStep.hidden ? "color" : personalLink ? "personal" : "resolution";
    for (const button of bar.children) {
      button.setAttribute("aria-pressed", String(button.dataset.view === current));
    }
  };

  bar.addEventListener("click", (event) => {
    const view = event.target.dataset.view;
    if (view) showView(view);
  });
  popup.addEventListener("close", syncBar);
  nameStep.addEventListener("submit", syncBar);
  resolutionStep.addEventListener("submit", syncBar);

  showView(params.has("to") ? "personal" : "name");
}
