// Link maker: turns a list of names into personal links.
// The names only live in this open page. Nothing here saves or sends them.

const siteUrl = SITE_URL ? SITE_URL.replace(/\/*$/, "/") : new URL("./", window.location.href).href;

const namesBox = document.getElementById("names");
const results = document.getElementById("results");
const resultsTitle = document.getElementById("results-title");
const list = document.getElementById("links");
const rowTemplate = document.getElementById("row");
const statusText = document.getElementById("status");

// ---------- Names to links ----------

// The same tidying as the greeting, so a line counts here only if it would show a name there
function readNames() {
  return namesBox.value
    .split(/\r\n|\r|\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((name) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(name));
}

// encodeURIComponent keeps spaces, accents, & and # from breaking the link
const makeLink = (name, number) => `${siteUrl}wish/?to=${encodeURIComponent(name)}&id=${number}`;

let people = []; // { number, name, link }

function showLinks() {
  people = readNames().map((name, i) => ({ number: i + 1, name, link: makeLink(name, i + 1) }));
  results.hidden = people.length === 0;
  resultsTitle.textContent = people.length === 1 ? "1 link" : `${people.length} links`;
  list.replaceChildren(...people.map(makeRow));
}

function makeRow({ number, name, link }) {
  const row = rowTemplate.content.cloneNode(true);
  // textContent treats a name as plain text, so it can't add anything to the page
  row.querySelector(".number").textContent = `${number}.`;
  row.querySelector(".person").textContent = name;

  const letters = Array.from(name);
  if (letters.length > MAX_NAME_LENGTH) {
    const warning = row.querySelector(".warning");
    warning.textContent = `Too long: the greeting will show "${letters.slice(0, MAX_NAME_LENGTH).join("").trim()}"`;
    warning.hidden = false;
  }

  row.querySelector(".link-message").textContent = PERSONAL_MESSAGE;
  const anchor = row.querySelector(".link");
  anchor.href = link;
  anchor.textContent = link;
  const copy = row.querySelector(".copy");
  const share = row.querySelector(".share");
  copy.setAttribute("aria-label", `Copy link and message for ${name}`);
  share.setAttribute("aria-label", `Share link and message for ${name}`);
  // One piece of text, because apps put a separate link wherever they like
  const text = `${link}\n${PERSONAL_MESSAGE}`;
  const copied = `Link and message for ${name} copied!`;
  copy.addEventListener("click", () => copyText(text, copied));
  share.addEventListener("click", () => shareMessage({ text }, text, copied));
  return row;
}

namesBox.addEventListener("input", showLinks);

// ---------- Copy and share ----------

let statusTimer = 0;
function showStatus(text) {
  clearTimeout(statusTimer);
  statusText.textContent = text;
  statusText.classList.add("shown");
  statusTimer = setTimeout(() => statusText.classList.remove("shown"), 2500);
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

async function copyText(text, message) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = copyWithSelection(text);
  }
  showStatus(copied ? message : "Copying is blocked here. Select the link and copy it by hand.");
}

// Opens the device's share menu. Without one, "textToCopy" is copied instead.
async function shareMessage(message, textToCopy, copiedMessage) {
  const copy = () => copyText(textToCopy, copiedMessage);
  if (!navigator.share || (navigator.canShare && !navigator.canShare(message))) return copy();
  try {
    await navigator.share(message);
  } catch (error) {
    // AbortError: they closed the share menu. InvalidStateError: it is already open.
    if (error.name !== "AbortError" && error.name !== "InvalidStateError") await copy();
  }
}

document.getElementById("copy-all").addEventListener("click", () => {
  const text = people.map(({ number, name, link }) => `${number}. ${name} – ${link}`).join("\n");
  copyText(text, people.length === 1 ? "1 link copied!" : `All ${people.length} links copied!`);
});

// ---------- General link ----------

const generalLink = document.getElementById("general-link");
generalLink.href = siteUrl;
generalLink.textContent = siteUrl;
document.getElementById("general-copy").addEventListener("click", () => copyText(siteUrl, "General link copied!"));
document.getElementById("general-share").addEventListener("click", () => shareMessage({ text: SHARE_MESSAGE, url: siteUrl }, `${SHARE_MESSAGE}\n${siteUrl}`, "Message and general link copied!"));

showLinks();
