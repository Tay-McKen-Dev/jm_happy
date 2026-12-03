// jmhappy widget: turns every <div class="jmhappy"> on a page into a happy box.
// Embed:
//   <div class="jmhappy" data-size="300x250"></div>
//   <script src="https://jmhappy.vercel.app/widget.js" async></script>
(function () {
  const API = "https://jmhappy.vercel.app/api/random";

  // Standard ad sizes: width, height, starting font size
  const SIZES = {
    "300x250": { w: 300, h: 250, font: 24 },
    "728x90": { w: 728, h: 90, font: 22 },
    "320x50": { w: 320, h: 50, font: 15 },
  };


  const THEMES = {
    sunny: { // OG THEME
      bg: "linear-gradient(135deg, #ffe7a3, #ffc1d6)",
      fg: "#3b2a3f",
    },
    shadow: {
      bg: "linear-gradient(135deg, #434342, #222121)",
      fg: "#cfcfcf",
    },
    midnight: {
      bg: "linear-gradient(135deg, #2a055a, #000862)",
      fg: "#cac792",
    },
    ocean: {
      bg: "linear-gradient(135deg, #50a7f3, #00c2f8)",
      fg: "#184222",
    },
    forest: {
      bg: "linear-gradient(135deg, #115629, #579f00)",
      fg: "#e5b487",
    },
    edgy: {
      bg: "linear-gradient(135deg, #000000, #151515)",
      fg: "#e21f1f",
    },

  };

  // Lives inside Shadow DOM, so the host page's CSS can't touch it (and ours can't leak out)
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
    .photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .credit {
      position: absolute; left: 6px; bottom: 4px;
      font-size: 10px; font-weight: 500;
      background: rgba(255,255,255,.8); padding: 1px 6px; border-radius: 6px;
    }
    .tag {
      position: absolute; right: 6px; bottom: 3px;
      font-size: 9px; font-weight: 500; opacity: .55;
    }
  `;

  function applyTheme(box, name){
    const theme = THEMES[name] || THEMES.sunny;     //find the theme, or default sunny
    box.style.setProperty("--bg", theme.bg);
    box.style.setProperty("--fg", theme.fg);
  }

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

  async function fill(el) {
    if (el.dataset.jmLoaded) return; // don't build the same slot twice
    el.dataset.jmLoaded = "1";

    const size = SIZES[el.dataset.size] || SIZES["300x250"];
    const root = el.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${STYLE}</style>
      <div class="box" style="width:${size.w}px;height:${size.h}px;font-size:${size.font}px">
        <span class="msg">Hello, Internet :)</span>
        <span class="tag">Smiling Phrases</span>
      </div>`;
    const box = root.querySelector(".box");
    const theme = THEMES[el.dataset.theme] || THEMES["sunny"];

    try {
      const res = await fetch(API, { cache: "no-store" });
      if (!res.ok) return; // keep the friendly fallback
      const item = await res.json();
      if (item.type === "photo" && item.image_url) showPhoto(box, item);
      else if (item.text) showPhrase(box, item.text);
    } catch (e) {
      // Network trouble: the fallback "Hello, Internet :)" stays up
    }
  }

  document.querySelectorAll(".smiling-phrases").forEach(fill);
})();
