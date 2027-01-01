// ---------- Settings ----------
// Shared by the greeting (script.js) and the link maker (links.js)

// SITE_URL: the general link. Share sends it, and every personal link starts with it.
// It starts with https:// and ends with /. If it is empty, the address of the page you
// have open is used instead.
const SITE_URL = "https://aineshkumar7official.github.io/new-year-2027/";

// LINKTREE_URL: where "All my links" at the bottom of the final page goes.
// Leave it empty ("") to hide that link.
const LINKTREE_URL = "https://linktr.ee/akpursuitsofficial";

// The short message sent together with the general link
const SHARE_MESSAGE = "Happy New Year 2027! Here is a little surprise for you:";

// The message copied or shared together with each personal link from the link maker
const PERSONAL_MESSAGE = "Happy New Year! Get your New Year wish from this link:";

// Longer names are cut to this many letters in the greeting
const MAX_NAME_LENGTH = 30;
