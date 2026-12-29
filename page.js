"use strict";

// The colour, the language, the gamepad and the number of the newest version.

const root = document.documentElement;
const remembered = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Some browsers keep nothing for some sites.
  }
};
const remember = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch { /* It looks the same until the page is closed. */ }
};

const PALETTES = ["burgundy", "deep-purple", "sierra-blue", "pacific-blue", "alpine-green", "titanium"];
const scene = dotScenes(document.querySelector("#scene"), { isLamp: true, first: 3 });

function setPalette(name) {
  root.dataset.palette = PALETTES.includes(name) ? name : "deep-purple";
  colorsChanged++;
  scene.redraw();
}

const languageButton = document.querySelector(".language");

function setLanguage(language) {
  root.lang = language;
  root.dataset.language = language;
  languageButton.setAttribute("aria-checked", String(language === "en"));
  languageButton.setAttribute("aria-label", language === "en" ? "Language: English" : "ভাষা: বাংলা");
  document.querySelector(".palette").setAttribute("aria-label", language === "en" ? "Change the colour" : "রং বদলান");
}

document.querySelector(".palette").addEventListener("click", () => {
  const next = PALETTES[(PALETTES.indexOf(root.dataset.palette) + 1) % PALETTES.length];
  remember("palette", next);
  setPalette(next);
});
languageButton.addEventListener("click", () => {
  const next = root.dataset.language === "bn" ? "en" : "bn";
  remember("language", next);
  setLanguage(next);
});
setPalette(remembered("palette"));
setLanguage(remembered("language") === "en" ? "en" : "bn");

/** The gamepad presses its own buttons, in the same order again and again. A tap makes it hurry. */
function gamepad(svg) {
  const KEYS = [[26, 27], [82, 25], [92, 35], [18, 35], [72, 35], [42, 47], [82, 45], [66, 47]];
  const [press, ripple, count] = ["#press", "#ripple", "#count"].map((name) => svg.querySelector(name));
  let at = 0;
  let last = null;
  let hurried = -Infinity;

  function draw(time) {
    at += min(0.1, time - (last ?? time)) * (time - hurried < 1.5 ? 6 : 1.8);
    last = time;
    const index = trunc(at) % KEYS.length;
    const passed = at % 1;
    for (const circle of [press, ripple]) {
      circle.setAttribute("cx", KEYS[index][0]);
      circle.setAttribute("cy", KEYS[index][1]);
    }
    press.setAttribute("opacity", passed < 0.6 ? "1" : "0");
    ripple.setAttribute("r", (5 + passed * 12).toFixed(2));
    ripple.setAttribute("opacity", (1 - passed).toFixed(2));
    count.textContent = String(index + 1);
  }

  svg.addEventListener("click", () => { hurried = performance.now() / 1000; });
  if (isStill) draw(0); else moving.add(draw);
}
gamepad(document.querySelector("#pad"));

// The page is complete without this line, so a failure needs no message.
fetch("https://api.github.com/repos/marufndc15/touch-macro-site/releases/latest")
  .then((answer) => (answer.ok ? answer.json() : Promise.reject(new Error(String(answer.status)))))
  .then(({ tag_name: tag, assets }) => {
    const version = tag.replace(/^v/, "");
    const megabytes = (assets.find(({ name }) => name === "touch-macro.apk").size / 1e6).toFixed(0);
    const line = document.querySelector("#release");
    line.querySelector("[lang=bn]").textContent = `ভার্সন ${version} · ${megabytes} MB · Android 8 বা নতুন`;
    line.querySelector("[lang=en]").textContent = `Version ${version} · ${megabytes} MB · Android 8 or newer`;
  })
  .catch(() => {});
