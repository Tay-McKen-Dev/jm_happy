// Smiling Phrases widget
// Turns every <div class="smiling-phrases"> on a page into a happy box.
//
// Embed snippet for other sites:
//   <div class="smiling-phrases" data-size="300x250" data-theme="sunny"></div>
//   <script src="https://jmhappy.vercel.app/widget.js" async></script>
//
// data-size:  "300x250" (default), "728x90" or "320x50"
// data-theme: any key in THEMES (default "sunny"); a viewer's own gear choice wins

(function () {
  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------

  const API = "https://jmhappy.vercel.app/api/random";
  const STORAGE_KEY = "smiling-phrases-theme"; // where a viewer's theme choice is saved

  // Standard ad sizes: width and height in px, plus a starting font size
  const SIZES = {
    "300x250": { w: 300, h: 250, font: 24 },
    "728x90": { w: 728, h: 90, font: 22 },
    "320x50": { w: 320, h: 50, font: 15 },
  };

  // Color themes: bg = background (any CSS background), fg = text color.
  // Add a new entry here and it gets a swatch in the gear menu automatically.
  const THEMES = {
    sunny: { bg: "linear-gradient(135deg, #ffe7a3, #ffc1d6)", fg: "#3b2a3f" }, // original
    shadow: { bg: "linear-gradient(135deg, #434342, #222121)", fg: "#cfcfcf" },
    midnight: { bg: "linear-gradient(135deg, #2a055a, #000862)", fg: "#cac792" },
    ocean: { bg: "linear-gradient(135deg, #50a7f3, #00c2f8)", fg: "#184222" },
    forest: { bg: "linear-gradient(135deg, #115629, #579f00)", fg: "#e5b487" },
    edgy: { bg: "linear-gradient(135deg, #000000, #151515)", fg: "#e21f1f" },
  };

  // Every box built on this page, so one theme click can restyle them all
  const boxes = [];

  // ---------------------------------------------------------------------------
  // Styles
  // Lives inside Shadow DOM, so the host page's CSS can't touch it (and ours
  // can't leak out). Inherited properties like color still pass in, which is
  // why .box always sets its own colors through --bg and --fg.
  // ---------------------------------------------------------------------------

  const STYLE = `
    :host { display: inline-block; }

    .box {
      position: relative;
      box-sizing: border-box;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 14px;
      border-radius: 12px;
      background: var(--bg);
      color: var(--fg);
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      font-weight: 600;
      text-align: center;
      line-height: 1.25;
    }
    .msg { overflow-wrap: anywhere; }

    /* Pet photos fill the whole box; the credit sits bottom-left */
    .photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .credit {
      position: absolute; left: 6px; bottom: 4px;
      font-size: 10px; font-weight: 500;
      background: rgba(255,255,255,.8); padding: 1px 6px; border-radius: 6px;
    }

    /* "Smiling Phrases" label, bottom-right */
    .tag {
      position: absolute; right: 6px; bottom: 3px;
      font-size: 9px; font-weight: 500; opacity: .55;
    }

    /* Gear button, top-right */
    .gear {
      position: absolute; top: 4px; right: 6px; z-index: 2;
      background: none; border: none; padding: 0; line-height: 1;
      color: inherit; font-size: 14px; opacity: .6; cursor: pointer;
    }
    .gear:hover { opacity: 1; }

    /* Theme picker overlay: hidden until it gets the "open" class */
    .picker {
      position: absolute; inset: 0; z-index: 3;
      display: none; align-items: center; justify-content: center; gap: 6px;
      background: rgba(0,0,0,.55);
    }
    .picker.open { display: flex; }
    .swatch {
      width: 40px; height: 32px; border-radius: 8px; cursor: pointer;
      border: 2px solid rgba(255,255,255,.8);
      font: 600 13px system-ui, sans-serif;
    }
  `;

  // ---------------------------------------------------------------------------
  // Themes
  // ---------------------------------------------------------------------------

  // Color one box. Unknown or missing names fall back to sunny.
  function applyTheme(box, name) {
    const theme = THEMES[name] || THEMES.sunny;
    box.style.setProperty("--bg", theme.bg);
    box.style.setProperty("--fg", theme.fg);
  }

  // Color every box on the page and close any open pickers
  function applyThemeToAll(name) {
    boxes.forEach((box) => {
      applyTheme(box, name);
      box.querySelector(".picker").classList.remove("open");
    });
  }

  // localStorage can throw (blocked storage, some private windows), so both
  // reading and saving are wrapped in try/catch and fail quietly.
  function loadSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveTheme(name) {
    try {
      localStorage.setItem(STORAGE_KEY, name);
    } catch (e) {}
  }

  // Fill the picker with one ":)" swatch per theme, colored like that theme
  function buildPicker(box) {
    const gear = box.querySelector(".gear");
    const picker = box.querySelector(".picker");

    gear.addEventListener("click", () => {
      picker.classList.toggle("open");
    });

    for (const name in THEMES) {
      const theme = THEMES[name];
      const swatch = document.createElement("button");
      swatch.className = "swatch";
      swatch.textContent = ":)";
      swatch.title = name; // tooltip
      swatch.style.background = theme.bg;
      swatch.style.color = theme.fg;

      swatch.addEventListener("click", () => {
        applyThemeToAll(name);
        saveTheme(name);
      });

      picker.appendChild(swatch);
    }
  }

  // ---------------------------------------------------------------------------
  // Content
  // ---------------------------------------------------------------------------

  // Shrink the text until it fits the box (long phrases in the small banner)
  function fitText(box, msg) {
    let size = parseFloat(getComputedStyle(box).fontSize);
    while (size > 10 && (msg.scrollHeight > box.clientHeight - 8 || msg.scrollWidth > box.clientWidth - 16)) {
      size -= 1;
      box.style.fontSize = size + "px";
    }
  }

  function showPhrase(box, text) {
    box.querySelectorAll(".photo, .credit").forEach((n) => n.remove());
    const msg = box.querySelector(".msg");
    msg.textContent = text; // textContent, never innerHTML: submitted text can't inject code
    fitText(box, msg);
  }

  function showPhoto(box, item) {
    box.querySelector(".msg").textContent = "";

    const img = document.createElement("img");
    img.className = "photo";
    img.src = item.image_url;
    img.alt = item.text || "A happy pet";
    box.appendChild(img);

    if (item.credit) {
      const credit = document.createElement("span");
      credit.className = "credit";
      credit.textContent = "📷 " + item.credit;
      box.appendChild(credit);
    }
  }

  // ---------------------------------------------------------------------------
  // Build one widget
  // ---------------------------------------------------------------------------

  async function fill(el) {
    if (el.dataset.spLoaded) return; // don't build the same slot twice
    el.dataset.spLoaded = "1";

    // 1. Build the box inside Shadow DOM, showing a friendly fallback right away
    const size = SIZES[el.dataset.size] || SIZES["300x250"];
    const root = el.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${STYLE}</style>
      <div class="box" style="width:${size.w}px;height:${size.h}px;font-size:${size.font}px">
        <span class="msg">Hello, Internet :)</span>
        <span class="tag">Smiling Phrases</span>
        <button class="gear" aria-label="Change theme">⚙</button>
        <div class="picker"></div>
      </div>`;
    const box = root.querySelector(".box");
    boxes.push(box);

    // 2. Theme: the viewer's saved choice wins, then the site's data-theme, then sunny
    applyTheme(box, loadSavedTheme() || el.dataset.theme);
    buildPicker(box);

    // 3. Swap the fallback for a random phrase or pet photo from the API
    try {
      const res = await fetch(API, { cache: "no-store" });
      if (!res.ok) return; // keep the fallback
      const item = await res.json();
      if (item.type === "photo" && item.image_url) showPhoto(box, item);
      else if (item.text) showPhrase(box, item.text);
    } catch (e) {
      // Network trouble: the fallback "Hello, Internet :)" stays up
    }
  }

  // ---------------------------------------------------------------------------
  // Start: build every widget slot on the page
  // ---------------------------------------------------------------------------

  document.querySelectorAll(".smiling-phrases").forEach(fill);
})();
