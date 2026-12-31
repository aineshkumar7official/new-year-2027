// ---------- Falling snow, drawn on one canvas behind the greeting ----------

const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const SNOW_COLOR = "#F5F9FF";
const SPARKLE_COLOR = "#8FD8FF";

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

const MAX_NAME_LENGTH = 30;

// Kept in memory only: never saved, sent or added to the link
const guest = { name: "", resolution: "" };

const popup = document.getElementById("popup");
const nameStep = document.getElementById("name-step");
const nameInput = document.getElementById("name-input");
const nameError = document.getElementById("name-error");
const resolutionStep = document.getElementById("resolution-step");
const resolutionInput = document.getElementById("resolution-input");
const stageTitle = document.getElementById("stage-title");
const nameElements = document.querySelectorAll("[data-guest-name]");

// Tidies spaces and limits the length. Returns "" if nothing visible is left.
function cleanName(text) {
  const tidy = (text || "").replace(/\s+/g, " ").trim();
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(tidy)) return "";
  return Array.from(tidy).slice(0, MAX_NAME_LENGTH).join("").trim();
}

// Shrinks a name until it fits its width on one or two lines
function fitName(element) {
  element.style.fontSize = "";
  element.style.overflowWrap = "";
  if (element.clientWidth === 0) return; // its screen is hidden

  const text = document.createRange();
  text.selectNodeContents(element);
  let size = parseFloat(getComputedStyle(element).fontSize);

  const fits = () => {
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
    const lines = Math.round(text.getBoundingClientRect().height / lineHeight);
    return element.scrollWidth <= element.clientWidth && lines <= 2;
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
  for (const element of nameElements) element.textContent = guest.name;
  fitNames();
}

window.addEventListener("resize", fitNames);
document.fonts.addEventListener("loadingdone", fitNames); // real font, real width

// ---------- Popup: name, then resolution, then the canvas ----------

function showStep(step) {
  nameStep.hidden = step !== nameStep;
  resolutionStep.hidden = step !== resolutionStep;
  popup.setAttribute("aria-labelledby", step === nameStep ? "name-title" : "resolution-title");
  if (!popup.open) popup.showModal();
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
  popup.close();
});

// Also runs for the Escape key or a phone's back gesture: that skips the
// resolution, but the popup comes back if we still need a name
popup.addEventListener("close", () => {
  if (!guest.name) {
    showStep(nameStep);
    return;
  }
  window.scrollTo(0, 0);
  stageTitle.focus({ preventScroll: true });
});

// ---------- Archery scene: first person, with the target far away ----------

const NAVY = "#0B1530";
const GOLD = "#FFD166";
const TARGET_DISTANCE = 14; // bigger = further away
const NOCK_DISTANCE = 0.5; // the arrow's back end, right by your hand
const TIP_DISTANCE = 1.47;
const PULL_BACK = 0.13; // how far a full pull moves the arrow back
const TIP_REACH = 0.66; // how far up the aiming line the arrowhead sits
const ARROW_LENGTH = TIP_DISTANCE - NOCK_DISTANCE;
const FLIGHT_SECONDS = 2.5;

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

// Phones see a thin slice of the scene, so the forest moves in towards the path
function getTrees(width, focal) {
  const view = width / 2 / focal; // how much fits either side of the path
  const spread = Math.min(1, Math.max(0.5, view / 0.9));
  if (spread === 1) return { trees: TREES, treeScale: 1 };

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
const scene = sceneCanvas.getContext("2d");

const mix = (a, b, amount) => a + (b - a) * amount;
const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => clamp01(value) ** 2 * (3 - 2 * clamp01(value));

// ready -> pulling -> flying -> hit
const shot = {
  phase: "ready",
  aim: { x: 0, y: 0 }, // how far off target the bow points; 0, 0 is dead center
  aligned: false,
  touched: false,
  settling: false, // gliding onto the exact center after a good aim
  pull: 0, // how far the string is drawn back, 0 to 1
  progress: 0, // how much of the flight time has passed, 0 to 1
  sinceHit: 0, // seconds
  sparkles: [],
};

// Flight speed over time: fast, then slow motion near the target, then the hit
function speedAt(time) {
  if (time < 0.6) return mix(0.4, 1, smooth(time / 0.12));
  if (time < 0.92) return mix(1, 0.13, smooth((time - 0.6) / 0.12));
  return mix(0.13, 1.2, smooth((time - 0.92) / 0.08));
}

// Adds up those speeds, giving the share of the distance covered at each moment
const TRAVEL = [0];
for (let i = 1; i <= 250; i++) TRAVEL.push(TRAVEL[i - 1] + speedAt((i - 0.5) / 250));

function travelAt(progress) {
  const position = clamp01(progress) * 250;
  const before = Math.floor(position);
  const after = Math.min(before + 1, 250);
  return mix(TRAVEL[before], TRAVEL[after], position - before) / TRAVEL[250];
}

// Measures the screen and places everything for the moment before launch
function getLayout() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const w = range.offsetWidth;
  const h = range.offsetHeight;
  const top = range.offsetTop;
  const centerX = width / 2;
  const horizon = top + h * 0.34;
  const focal = height - horizon; // how strongly things grow as they get closer

  const farSize = focal / TARGET_DISTANCE;
  const radius = Math.max(13, Math.min(30, Math.min(w, h) * 0.062));
  const target = { x: centerX, y: horizon + farSize - radius * 1.7 };

  // The arrow lies on a straight line from your hand to wherever you aim
  const nock = { x: centerX + Math.min(w * 0.1, 60), y: top + h * 0.97 };
  const aimRange = Math.min(w * 0.4, h * 0.6, 300); // pixels for an aim of 1
  const along = (amount) => ({
    x: mix(nock.x, target.x + shot.aim.x * aimRange, amount),
    y: mix(nock.y, target.y + shot.aim.y * aimRange, amount),
  });

  return {
    ...getTrees(width, focal),
    width, height, centerX, horizon, focal, nock, target, radius, aimRange, along,
    bowSize: Math.min(w * 0.44, h * 0.6, 300), // half the bow's length
    targetRadius: radius / farSize, // in scene units, where 1 = your eye height
    targetHeight: (radius * 1.7) / farSize,
    // How close the camera ends up, so the target nicely fills any screen
    endDistance: (focal * radius) / farSize / Math.min(width * 0.36, height * 0.28),
  };
}

// Where the arrow is in the scene, from your hand to the bullseye
function getArrow(layout) {
  const { centerX, horizon, focal, along, targetHeight } = layout;
  const back = shot.pull * PULL_BACK;
  const toScene = (point, distance) => ({
    x: ((point.x - centerX) * distance) / focal,
    y: 1 - ((point.y - horizon) * distance) / focal,
  });
  const startNock = toScene(along(-back), NOCK_DISTANCE);
  const startTip = toScene(along(TIP_REACH - back), TIP_DISTANCE);

  // Every shot curves gently onto the bullseye, so it can't miss
  const travel = travelAt(shot.progress);
  const curve = travel * travel;
  const tipZ = mix(TIP_DISTANCE, TARGET_DISTANCE, travel);
  return {
    tip: {
      x: mix(startTip.x, 0, curve),
      y: mix(startTip.y, targetHeight, curve),
      z: tipZ,
    },
    nock: {
      x: mix(startNock.x, 0.15, curve),
      y: mix(startNock.y, targetHeight - 0.26, curve),
      z: tipZ - ARROW_LENGTH,
    },
  };
}

// The camera flies just behind the arrow
function getCamera(layout, arrow) {
  const { centerX, focal, endDistance } = layout;
  const { progress } = shot;
  let gap = mix(NOCK_DISTANCE, 0.65, smooth(progress / 0.25));
  gap = mix(gap, endDistance - ARROW_LENGTH, smooth((progress - 0.55) / 0.45));

  const z = arrow.nock.z - gap;
  const y = mix(1, layout.targetHeight, smooth(progress));
  const horizon = mix(layout.horizon, layout.height * 0.42, smooth(progress));

  // Perspective: dividing by distance makes far things small and near the horizon
  const project = (pointX, pointY, pointZ) => {
    const size = focal / (pointZ - z);
    return { x: centerX + pointX * size, y: horizon + (y - pointY) * size, size };
  };
  return { z, horizon, project };
}

// ---------- Light from the glowing arrowhead ----------

const LIGHT_COLOR = "255 168 66"; // extra orange, because the snow adds blue

function getLight(arrow) {
  let power = 0;
  if (shot.phase === "ready" && shot.aligned) power = 0.25; // a hint that it's ready
  if (shot.phase === "pulling") power = mix(0.25, 0.5, shot.pull);
  if (shot.phase === "flying") power = mix(0.5, 1, smooth(shot.progress / 0.08));
  if (shot.phase === "hit") power = mix(1.7, 0.6, smooth(shot.sinceHit / 0.6));

  // The rest of the night gets darker in flight, so the light stands out
  const dim = shot.phase === "hit" ? 1 : smooth(shot.progress / 0.15);
  return { x: arrow.tip.x, z: arrow.tip.z, power, dim };
}

// How brightly the arrow lights a spot on the ground: strong nearby, soon fading
function lightAt(light, x, z) {
  const squared = (x - light.x) ** 2 + (z - light.z) ** 2;
  return Math.min(1, (light.power * light.dim * 2) / (1 + squared * 0.13));
}

function drawGlow(x, y, radius, strength, flatten = 1) {
  const glow = scene.createRadialGradient(0, 0, 0, 0, 0, radius);
  glow.addColorStop(0, `rgb(${LIGHT_COLOR} / ${strength})`);
  glow.addColorStop(0.35, `rgb(${LIGHT_COLOR} / ${strength * 0.4})`);
  glow.addColorStop(1, `rgb(${LIGHT_COLOR} / 0)`);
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
  scene.fillStyle = `rgb(6 12 32 / ${strength * 0.6})`;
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
  scene.fillStyle = `rgb(${mix(26, 92, glow)} ${mix(43, 66, glow)} ${mix(85, 92, glow)})`;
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
  snow.addColorStop(0, "#6F96C0");
  snow.addColorStop(0.25, "#3F6192");
  snow.addColorStop(1, "#1B2D58");
  scene.fillStyle = snow;
  scene.fillRect(0, horizon - 1, width, height - horizon + 1);

  scene.fillStyle = `rgb(8 16 42 / ${light.dim * 0.35})`;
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
  scene.fillStyle = "rgb(245 249 255 / 0.1)";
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
    scene.fillStyle = `rgb(255 ${mix(249, 226, lit)} ${mix(255, 170, lit)} / ${mix(0.2, 0.75, lit)})`;
    const bump = camera.project(x, 0, distance);
    scene.beginPath();
    scene.ellipse(bump.x, bump.y, bump.size * 0.12, bump.size * 0.02, 0, 0, Math.PI * 2);
    scene.fill();
  }
}

// lit: 0 to 1. side: which side faces the arrow, -1 left or 1 right.
function drawTree({ x, y, size }, distance, { lit, side, dim, bulbs }) {
  const treeHeight = size * 2.3;
  const treeWidth = size * 1.05;
  const layers = 3;

  // Trees fade towards the misty blue of the field as they get further away
  const haze = Math.min(distance / TARGET_DISTANCE, 1) * 0.5;
  const dark = 1 - dim * 0.4;
  const shade = (color, mist, warm, amount) => mix(mix(color, mist, haze) * dark, warm, amount);
  const fade = (r, g, b, amount) =>
    `rgb(${shade(r, 70, 255, amount)} ${shade(g, 104, 178, amount)} ${shade(b, 156, 84, amount)})`;

  for (let i = 0; i < layers; i++) {
    const layerWidth = treeWidth * (1 - i * 0.25);
    const base = y - treeHeight * (0.08 + i * 0.27);
    const peak = base - treeHeight * 0.4;

    scene.fillStyle = fade(20, 37, 80, lit * 0.28);
    scene.beginPath();
    scene.moveTo(x, peak);
    scene.lineTo(x + layerWidth / 2, base);
    scene.lineTo(x - layerWidth / 2, base);
    scene.fill();

    // The side facing the arrow catches its light
    if (lit > 0.02) {
      scene.fillStyle = fade(20, 37, 80, lit * 0.8);
      scene.beginPath();
      scene.moveTo(x, peak);
      scene.lineTo(x + (side * layerWidth) / 2, base);
      scene.lineTo(x + side * layerWidth * 0.08, base);
      scene.fill();
    }

    // Snow resting on each layer
    scene.fillStyle = fade(225, 238, 250, lit * 0.6);
    scene.beginPath();
    scene.moveTo(x, peak);
    scene.lineTo(x + layerWidth * 0.2, mix(peak, base, 0.4));
    scene.lineTo(x + layerWidth * 0.05, mix(peak, base, 0.32));
    scene.lineTo(x - layerWidth * 0.08, mix(peak, base, 0.45));
    scene.lineTo(x - layerWidth * 0.2, mix(peak, base, 0.4));
    scene.fill();
  }
  scene.fillStyle = "#0E1A3A";
  scene.fillRect(x - treeWidth * 0.05, y - treeHeight * 0.08, treeWidth * 0.1, treeHeight * 0.08);
  if (bulbs > 0) drawTreeLights(x, y, treeWidth, treeHeight, bulbs);
}

// [sideways, height] of each bulb, as a share of the tree's size
const BULBS = [
  [-0.36, 0.13], [-0.12, 0.17], [0.14, 0.13], [0.35, 0.17],
  [-0.24, 0.4], [0.02, 0.43], [0.25, 0.39],
  [-0.12, 0.66], [0.12, 0.69],
];
const BULB_COLORS = [GOLD, SPARKLE_COLOR, SNOW_COLOR];

// Festive lights that switch on as the arrow gets close, and stay on
function drawTreeLights(x, y, treeWidth, treeHeight, bulbs) {
  const size = Math.max(0.9, Math.min(treeWidth * 0.032, 7)) * bulbs;
  BULBS.forEach(([across, up], i) => {
    const bulbX = x + across * treeWidth;
    const bulbY = y - up * treeHeight;
    scene.fillStyle = BULB_COLORS[i % BULB_COLORS.length];
    scene.globalAlpha = 0.28 * bulbs; // soft halo
    scene.beginPath();
    scene.arc(bulbX, bulbY, size * 2.8, 0, Math.PI * 2);
    scene.fill();
    scene.globalAlpha = bulbs;
    scene.beginPath();
    scene.arc(bulbX, bulbY, size, 0, Math.PI * 2);
    scene.fill();
  });

  scene.fillStyle = GOLD; // star on top
  drawSparkle(scene, x, y - treeHeight * 1.02, size * 5);
  scene.globalAlpha = 1;
}

function drawTarget({ x, y, radius, footY }) {
  // A warm glow helps you spot it
  const glow = scene.createRadialGradient(x, y, radius * 0.9, x, y, radius * 2.6);
  glow.addColorStop(0, "rgb(255 209 102 / 0.4)");
  glow.addColorStop(1, "rgb(255 209 102 / 0)");
  scene.fillStyle = glow;
  scene.beginPath();
  scene.arc(x, y, radius * 2.6, 0, Math.PI * 2);
  scene.fill();

  // Wooden legs
  scene.strokeStyle = "#0E1A3A";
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

// Dots and a ring show exactly where the bow is pointing
function drawAimLine({ along, radius }) {
  const color = STATUS_COLORS[getCloseness()];
  scene.fillStyle = color;
  for (let amount = TIP_REACH + 0.05; amount < 0.93; amount += 0.045) {
    const dot = along(amount);
    scene.beginPath();
    scene.arc(dot.x, dot.y, mix(3.4, 1.4, (amount - TIP_REACH) / 0.27), 0, Math.PI * 2);
    scene.fill();
  }

  const { x, y } = along(1);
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

  scene.fillStyle = "#24407A"; // sleeve, wider near you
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

// Tilted, so the bow never hides the target. The ends bend back towards you.
// These are measured from the grip, before turning the bow to face your aim.
const BOW_TIPS = [[-0.95, 0.42], [0.95, 0.08]];

function getBow({ along, nock, target, bowSize }) {
  const grip = along(0.44);
  const aim = along(1);
  const turn = Math.atan2(aim.y - nock.y, aim.x - nock.x) -
    Math.atan2(target.y - nock.y, target.x - nock.x);
  const tips = BOW_TIPS.map(([x, y]) => ({
    x: grip.x + (x * Math.cos(turn) - y * Math.sin(turn)) * bowSize,
    y: grip.y + (x * Math.sin(turn) + y * Math.cos(turn)) * bowSize,
  }));
  return { grip, turn, tips, bowSize };
}

function drawBow({ grip, turn, tips, bowSize }, stringPoint) {
  // String: pulled back to your hand, or straight after release
  scene.strokeStyle = SNOW_COLOR;
  scene.lineWidth = 1.5;
  scene.beginPath();
  scene.moveTo(tips[0].x, tips[0].y);
  scene.lineTo(stringPoint.x, stringPoint.y);
  scene.lineTo(tips[1].x, tips[1].y);
  scene.stroke();

  // Each limb is thick at the grip and thin at the end
  const thick = Math.max(5, bowSize * 0.05);
  scene.save();
  scene.translate(grip.x, grip.y);
  scene.rotate(turn);
  scene.fillStyle = GOLD;
  for (const [x, y] of BOW_TIPS) {
    const bendX = x * bowSize * 0.6;
    const bendY = (y * 0.1 - 0.08) * bowSize;
    scene.beginPath();
    scene.moveTo(0, -thick);
    scene.quadraticCurveTo(bendX, bendY - thick, x * bowSize, y * bowSize);
    scene.quadraticCurveTo(bendX, bendY + thick, 0, thick);
    scene.fill();
  }
  scene.restore();
}

// Wide at the end near you and narrow at the tip, so it points into the distance
function drawArrow(layout, arrow, camera) {
  const nock = camera.project(arrow.nock.x, arrow.nock.y, arrow.nock.z);
  const tip = camera.project(arrow.tip.x, arrow.tip.y, arrow.tip.z);
  const length = Math.hypot(tip.x - nock.x, tip.y - nock.y);
  const thickness = (Math.max(6.5, layout.bowSize * 0.055) * NOCK_DISTANCE) / layout.focal;
  const wide = Math.max(2, thickness * nock.size);
  const thin = Math.max(1, thickness * tip.size);

  scene.save();
  scene.translate(nock.x, nock.y);
  scene.rotate(Math.atan2(tip.y - nock.y, tip.x - nock.x));

  // Feathers
  scene.fillStyle = GOLD;
  for (const side of [-1, 1]) {
    scene.beginPath();
    scene.moveTo(length * 0.06, 0);
    scene.lineTo(length * 0.03, side * wide * 3.2);
    scene.lineTo(length * 0.2, side * wide * 2.3);
    scene.lineTo(length * 0.28, 0);
    scene.fill();
  }

  scene.fillStyle = SNOW_COLOR;
  scene.strokeStyle = NAVY; // thin outline keeps it visible against the target
  scene.lineWidth = 1.5;
  scene.beginPath();
  scene.moveTo(0, -wide);
  scene.lineTo(length * 0.97, -thin);
  scene.lineTo(length * 0.97, thin);
  scene.lineTo(0, wide);
  scene.closePath();
  scene.fill();
  scene.stroke();

  // After the hit, the arrowhead is buried in the target
  if (shot.phase !== "hit") {
    scene.fillStyle = GOLD;
    scene.beginPath();
    scene.moveTo(length * 1.02, 0);
    scene.lineTo(length * 0.85, -thin * 3.8);
    scene.lineTo(length * 0.89, 0);
    scene.lineTo(length * 0.85, thin * 3.8);
    scene.fill();
  }
  scene.restore();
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

function drawScene() {
  const { width, height, bowSize, trees, treeScale } = layout;
  const arrow = getArrow(layout);
  const camera = getCamera(layout, arrow);
  const light = getLight(arrow);
  const inHand = shot.phase === "ready" || shot.phase === "pulling";
  scene.clearRect(0, 0, width, height);

  // A quick shake when the arrow lands
  scene.save();
  if (shot.phase === "hit" && !reducedMotion.matches && shot.sinceHit < 0.3) {
    const strength = 7 * (1 - shot.sinceHit / 0.3);
    scene.translate(Math.sin(shot.sinceHit * 90) * strength, Math.cos(shot.sinceHit * 75) * strength);
  }

  // Far things first, so near things cover them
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
        bulbs: light.dim * smooth((light.z + 4.5 - distance) / 1.6),
      });
    }
  }
  const center = camera.project(0, layout.targetHeight, TARGET_DISTANCE);
  const foot = camera.project(0, 0, TARGET_DISTANCE);
  drawTarget({ x: center.x, y: center.y, radius: layout.targetRadius * center.size, footY: foot.y });
  if (inHand) drawAimLine(layout);

  // After release, your hands and bow drop out of view
  const hand = bowSize * 0.2;
  const nock = camera.project(arrow.nock.x, arrow.nock.y, arrow.nock.z);
  const leaving = clamp01((shot.progress * FLIGHT_SECONDS) / 0.45);
  const holding = inHand ? nock : layout.along(-PULL_BACK);
  const drawHands = (part) => {
    if (leaving >= 1) return;
    scene.save();
    scene.translate(0, leaving * leaving * height * 0.8);
    part();
    scene.restore();
  };

  drawHands(() => {
    const bow = getBow(layout);
    const { grip } = bow;
    const [left, right] = bow.tips;
    const straight = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 };
    drawBow(bow, inHand ? nock : straight);
    drawArm({ x: width / 2 - bowSize * 1.1, y: height + hand }, { x: grip.x - hand * 0.3, y: grip.y + hand * 0.5 }, hand);
  });
  drawSparkles(camera);
  drawArrow(layout, arrow, camera);
  if (light.power > 0) {
    const head = camera.project(arrow.tip.x, arrow.tip.y, arrow.tip.z);
    const reach = Math.min(Math.max(head.size * 0.7, bowSize * 0.5), width * 0.8);
    // Softer up close, so the target keeps its colors
    const soften = mix(1, 0.3, smooth((shot.progress - 0.4) / 0.4));
    drawGlow(head.x, head.y, reach, Math.min(0.9, 0.75 * light.power) * soften);
  }
  drawHands(() => {
    drawArm({ x: width / 2 + bowSize * 1.1, y: height + hand * 2 }, { x: holding.x + hand * 0.3, y: holding.y + hand * 0.2 }, hand * 1.25);
  });
  scene.restore();

  // Short, soft flash
  if (shot.phase === "hit" && !reducedMotion.matches && shot.sinceHit < 0.5) {
    scene.globalAlpha = 0.8 * (1 - shot.sinceHit / 0.5) ** 2;
    scene.fillStyle = "#FFF4D6";
    scene.fillRect(0, 0, width, height);
    scene.globalAlpha = 1;
  }
}

// ---------- Aiming and launching ----------

const launchButton = document.getElementById("launch");
const SPARKLE_COLORS = [GOLD, GOLD, SPARKLE_COLOR, SNOW_COLOR];
const PULL_SECONDS = 0.25;
const ENOUGH_PULL = 0.6; // pull at least this far for letting go to fire
let sceneFrame = 0;
let sceneTime = 0;
let drag = null; // the finger or mouse currently aiming or pulling
let trailDebt = 0; // part of a sparkle still owed, so all screens get the same trail

function setPhase(phase) {
  shot.phase = phase;
  stage.dataset.phase = phase;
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
  trailDebt += 620 * seconds;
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
    shot.pull = Math.min(1, shot.pull + seconds / PULL_SECONDS);
    if (shot.pull === 1) setPhase("flying");
  } else if (shot.phase === "flying") {
    const before = getArrow(layout).nock;
    shot.progress = Math.min(1, shot.progress + seconds / FLIGHT_SECONDS);
    leaveTrail(before, getArrow(layout).nock, seconds);
    if (shot.progress === 1) hitTarget();
  } else if (shot.phase === "hit") {
    shot.sinceHit += seconds;
  }

  drawScene();
  const relaxing = shot.phase === "ready" && !drag && shot.pull > 0;
  const busy = shot.settling || relaxing || shot.phase === "pulling" || shot.phase === "flying" ||
    shot.sparkles.length > 0 || (shot.phase === "hit" && shot.sinceHit < 0.6);
  sceneFrame = busy ? requestAnimationFrame(animateScene) : 0;
}

function startLoop() {
  if (sceneFrame) return; // already running
  sceneTime = performance.now();
  sceneFrame = requestAnimationFrame(animateScene);
}

// How near the aim is, used to color the text and the aiming ring
const GREEN = "#7CF29A";
const STATUS_COLORS = { start: SNOW_COLOR, far: "#FF8080", near: GREEN, close: GREEN, ready: GOLD };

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
  if (shot.aligned) return shot.pull >= ENOUGH_PULL ? "Let go to fire!" : "Hold and pull back \u2193";
  return shot.touched ? getDirections() : "Drag to aim at the target";
}

// The button doubles as the status, and the title says what to do next
function showStatus() {
  const { phase, aligned } = shot;
  stage.dataset.aligned = aligned;
  stageTitle.style.color = phase === "hit" ? "" : STATUS_COLORS[getCloseness()];
  launchButton.setAttribute("aria-disabled", String(phase === "ready" && !aligned));

  launchButton.textContent = phase === "hit" ? "Replay" : aligned ? "Launch" : "Not Ready";

  // Only touch the text when it changes, so screen readers don't repeat it
  const instruction = getInstruction();
  if (stageTitle.textContent !== instruction) stageTitle.textContent = instruction;
}

// How close counts as lined up: forgiving on small screens
function getAllowed() {
  return Math.max(20, layout.radius);
}

function setAim(x, y) {
  shot.aim.x = Math.min(1.1, Math.max(-1.1, x));
  shot.aim.y = Math.min(0.6, Math.max(-0.6, y));

  shot.aligned = Math.hypot(shot.aim.x, shot.aim.y) * layout.aimRange <= getAllowed();
  showStatus();
  drawScene();
}

// Every round starts off target, on a random side
function startOffTarget() {
  const side = Math.random() < 0.5 ? -1 : 1;
  shot.aligned = false;
  shot.touched = false; // no directions until the first drag
  shot.aim = { x: side * random(0.75, 1), y: random(-0.3, 0.4) };
}

function launch() {
  if (shot.phase !== "ready" || !shot.aligned || popup.open) return;

  if (reducedMotion.matches) {
    shot.pull = 1;
    shot.progress = 1;
    hitTarget();
    shot.sinceHit = 1; // past the flash
    drawScene();
    return;
  }

  setPhase("pulling");
  startLoop();
}

// The fireworks finale will start from here
function hitTarget() {
  setPhase("hit");
  shot.sinceHit = 0;
  if (!reducedMotion.matches) {
    const bullseye = { x: 0, y: layout.targetHeight, z: TARGET_DISTANCE };
    for (let i = 0; i < 150; i++) addSparkle(bullseye, 1.7, 1.3, 0.09);
  }
  showStatus();
  launchButton.focus({ preventScroll: true });
}

function resetShot() {
  drag = null;
  cancelAnimationFrame(sceneFrame);
  sceneFrame = 0;
  Object.assign(shot, { pull: 0, progress: 0, sinceHit: 0, sparkles: [], settling: false });
  startOffTarget();
  setPhase("ready");
  showStatus();
  drawScene();
}

launchButton.addEventListener("click", () => {
  if (shot.phase === "hit") resetShot();
  else launch();
});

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
  const away = Math.max(Math.abs(dx), -dy);

  if (away > UNLOCK_DISTANCE && away > dy) {
    // Clearly heading elsewhere: go back to aiming, just outside the target
    const step = getAllowed() * 1.5;
    const sideways = Math.abs(dx) > -dy;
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
    stageTitle.textContent = "Hold and pull back \u2193";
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

// ---------- Start ----------

// Fetch the finale's font early, so the surprise appears instantly
document.fonts.load('1em "Pesta Tahun Baru"');

const params = new URLSearchParams(window.location.search);
setGuestName(params.get("to"));

if (guest.name) {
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

    resetShot();
    if (view === "canvas") popup.close();
    else showStep(view === "name" ? nameStep : resolutionStep);
    syncBar();
  };

  // Only things inside an open popup can be clicked, so the bar moves with it
  const syncBar = () => {
    (popup.open ? popup : document.body).append(bar);
    const current = !popup.open ? "canvas" : nameStep.hidden ? "resolution" : "name";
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

  showView(params.has("to") ? "resolution" : "name");
}
