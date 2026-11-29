(() => {
  const MAX_REPEAT = 5000;
  const MAX_CHARS = 1000000;
  const fonts = [
    { name: "Bold", upper: 0x1d400, lower: 0x1d41a, digits: 0x1d7ce },
    { name: "Italic", upper: 0x1d434, lower: 0x1d44e },
    { name: "Bold italic", upper: 0x1d468, lower: 0x1d482 },
    { name: "Script", upper: 0x1d49c, lower: 0x1d4b6 },
    { name: "Fraktur", upper: 0x1d504, lower: 0x1d51e },
    { name: "Double-struck", upper: 0x1d538, lower: 0x1d552 },
    { name: "Sans", upper: 0x1d5a0, lower: 0x1d5ba, digits: 0x1d7e2 },
    { name: "Sans bold", upper: 0x1d5d4, lower: 0x1d5ee, digits: 0x1d7ec },
    { name: "Monospace", upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
    { name: "Full width", fullWidth: true },
    { name: "Circled", circled: true },
    { name: "Small caps", smallCaps: true },
  ];
  const frames = [
    ["꧁༺ ", " ༻꧂"], ["『 ", " 』"], ["★彡 ", " 彡★"], ["✦ ", " ✦"],
    ["♛ ", " ♛"], ["༺ ", " ༻"], ["【 ", " 】"], ["ღ ", " ღ"],
    ["⫷ ", " ⫸"], ["◈ ", " ◈"], ["꧁ ", " ꧂"], ["⚡ ", " ⚡"],
  ];
  const extras = ["", " ✨", " 👑", " • VIP", " ♛", " ★", " | Official", " ⚡", " ♡", " 💎", " ™", " 𓆩♡𓆪"];
  const styleTotal = fonts.length * frames.length * extras.length;
  const favoriteKey = "vip-profile-studio-favorites";
  const textTools = [
    ["upper", "UPPERCASE"], ["lower", "lowercase"], ["title", "Title Case"],
    ["alternate", "aLtErNaTe"], ["reverse", "Reverse text"], ["reverse-lines", "Reverse lines"],
    ["trim", "Clean spaces"], ["unique", "Unique lines"], ["remove-empty", "Remove blanks"],
    ["sort", "Sort lines"],
  ];
  let lastRoute = "";

  function applyFont(text, style) {
    return Array.from(text, (character) => {
      const code = character.codePointAt(0);
      if (style.fullWidth && code >= 0x21 && code <= 0x7e) return String.fromCodePoint(code + 0xfee0);
      if (style.circled && code >= 65 && code <= 90) return String.fromCodePoint(0x24b6 + code - 65);
      if (style.circled && code >= 97 && code <= 122) return String.fromCodePoint(0x24d0 + code - 97);
      if (style.smallCaps && ((code >= 65 && code <= 90) || (code >= 97 && code <= 122))) {
        return "ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ"[code >= 97 ? code - 97 : code - 65];
      }
      if (style.upper && code >= 65 && code <= 90) return String.fromCodePoint(style.upper + code - 65);
      if (style.lower && code >= 97 && code <= 122) return String.fromCodePoint(style.lower + code - 97);
      if (style.digits && code >= 48 && code <= 57) return String.fromCodePoint(style.digits + code - 48);
      return character;
    }).join("");
  }

  function makeStyle(text, fontIndex, frameIndex, extraIndex) {
    return `${frames[frameIndex][0]}${applyFont(text, fonts[fontIndex])}${extras[extraIndex]}${frames[frameIndex][1]}`;
  }

  function transform(text, action) {
    switch (action) {
      case "upper": return text.toLocaleUpperCase();
      case "lower": return text.toLocaleLowerCase();
      case "title": return text.toLocaleLowerCase().replace(/(^|[\s-])\p{L}/gu, (part) => part.toLocaleUpperCase());
      case "alternate": return Array.from(text, (character, index) => index % 2 ? character.toLocaleLowerCase() : character.toLocaleUpperCase()).join("");
      case "reverse": return Array.from(text).reverse().join("");
      case "reverse-lines": return text.split(/\r?\n/).reverse().join("\n");
      case "trim": return text.split(/\r?\n/).map((line) => line.replace(/[ \t]+/g, " ").trim()).join("\n");
      case "unique": return [...new Set(text.split(/\r?\n/))].join("\n");
      case "remove-empty": return text.split(/\r?\n/).filter((line) => line.trim()).join("\n");
      case "sort": return text.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n");
      default: return text;
    }
  }

  function createFontPage() {
    const section = document.createElement("section");
    section.className = "vip-inline-tools";
    section.dataset.vipToolsRoute = "font-generator";
    section.innerHTML = `
      <header class="vip-inline-heading">
        <span class="vip-inline-kicker">FREE CREATOR TOOLS</span>
        <h2>More tools for your text</h2>
        <p>Extra styles, repeat controls and text editing—right here in the Font Generator.</p>
      </header>
      <div class="vip-inline-grid">
        <section class="vip-inline-card" aria-labelledby="vip-styles-heading">
          <div class="vip-inline-card-heading"><span class="vip-inline-icon">✧</span><div><h3 id="vip-styles-heading">1,728+ Name Style Combinations</h3><p>Combine Unicode fonts, frames and decorations. All styles are free.</p></div></div>
          <label class="vip-inline-label">Text to style<input data-field="style-input" maxlength="120" placeholder="Enter your name"></label>
          <div class="vip-inline-controls">
            <label class="vip-inline-label">Font<select data-field="font"></select></label>
            <label class="vip-inline-label">Frame<select data-field="frame"></select></label>
            <label class="vip-inline-label">Decoration<select data-field="extra"></select></label>
          </div>
          <div class="vip-inline-preview"><span data-field="style-label">PREVIEW</span><output data-field="style-output">Type your name above</output></div>
          <div class="vip-inline-actions"><button type="button" data-action="random-style">Surprise me</button><button type="button" data-action="save-style">☆ Save</button><button type="button" class="vip-inline-primary" data-action="copy-style">Copy style</button></div>
          <div data-field="favorites" class="vip-inline-favorites" hidden></div>
          <small class="vip-inline-count" data-field="style-count">Combination 1 of 1,728</small>
        </section>

        <section class="vip-inline-card" aria-labelledby="vip-repeat-heading">
          <div class="vip-inline-card-heading"><span class="vip-inline-icon">↟</span><div><h3 id="vip-repeat-heading">Text Repeater</h3><p>Repeat text up to 5,000 times, with custom lines and separators.</p></div></div>
          <label class="vip-inline-label">Text to repeat<textarea data-field="repeat-input" rows="2" maxlength="1000" placeholder="Enter your name or message"></textarea></label>
          <div class="vip-inline-controls">
            <label class="vip-inline-label">Repeat count (1–5,000)<input data-field="repeat-count" type="number" min="1" max="5000" value="100" step="1"></label>
            <label class="vip-inline-label">Output style<select data-field="repeat-style"><option value="newline">One per line</option><option value="blank">Blank line between</option><option value="bullet">Bullet list</option><option value="number">Numbered list</option><option value="space">Inline with spaces</option></select></label>
          </div>
          <div class="vip-inline-quick" aria-label="Quick repeat counts"><button type="button" data-count="100">100</button><button type="button" data-count="200">200</button><button type="button" data-count="500">500</button><button type="button" data-count="1000">1,000</button><span data-field="repeat-status" aria-live="polite">0 characters</span></div>
          <label class="vip-inline-label">Preview<textarea data-field="repeat-output" rows="4" readonly placeholder="Repeated text appears here"></textarea></label>
          <div class="vip-inline-actions"><button type="button" class="vip-inline-primary" data-action="copy-repeat">Copy repeated text</button><button type="button" data-action="download-repeat">Download .txt</button></div>
        </section>

        <section class="vip-inline-card" aria-labelledby="vip-textlab-heading">
          <div class="vip-inline-card-heading"><span class="vip-inline-icon">Aa</span><div><h3 id="vip-textlab-heading">Text Lab</h3><p>Format and organize text with ten quick actions.</p></div></div>
          <label class="vip-inline-label">Text to edit <small data-field="text-count">0 characters · 0 words · 0 lines</small><textarea data-field="text-input" rows="3" maxlength="5000" placeholder="Type or paste text"></textarea></label>
          <div class="vip-inline-text-actions">${textTools.map(([action, label]) => `<button type="button" data-transform="${action}">${label}</button>`).join("")}</div>
          <div class="vip-inline-controls vip-inline-decorate"><label class="vip-inline-label">Prefix<input data-field="prefix" maxlength="80" placeholder="Optional"></label><label class="vip-inline-label">Suffix<input data-field="suffix" maxlength="80" placeholder="Optional"></label><button type="button" data-action="decorate">Apply</button></div>
          <label class="vip-inline-label">Result<textarea data-field="text-output" rows="3" readonly placeholder="Choose an action or type to clean up text"></textarea></label>
          <div class="vip-inline-actions"><button type="button" class="vip-inline-primary" data-action="copy-text">Copy result</button><button type="button" data-action="download-text">Download .txt</button></div>
        </section>
      </div>
      <p class="vip-inline-message" data-field="message" aria-live="polite"></p>
      <p class="vip-inline-privacy">Free to use. Your text stays in your browser and is not uploaded.</p>
    `;
    setupFontTools(section);
    return section;
  }

  function createBioPage() {
    const section = document.createElement("section");
    section.className = "vip-inline-tools vip-inline-bio";
    section.dataset.vipToolsRoute = "bio-templates";
    section.innerHTML = `
      <section class="vip-inline-card" aria-labelledby="vip-bio-builder-heading">
        <div class="vip-inline-card-heading"><span class="vip-inline-icon">♡</span><div><span class="vip-inline-kicker">BUILT INTO BIO TEMPLATES</span><h2 id="vip-bio-builder-heading">Profile Bio Builder</h2><p>Customize a profile bio and preview it before copying.</p></div></div>
        <div class="vip-inline-controls"><label class="vip-inline-label">Display name<input data-field="bio-name" maxlength="80" placeholder="Your name"></label><label class="vip-inline-label">Bio style<select data-field="bio-design"><option value="royal">Royal</option><option value="minimal">Minimal</option><option value="cyber">Cyber</option><option value="elegant">Elegant</option><option value="gamer">Gamer</option><option value="creator">Creator</option></select></label></div>
        <label class="vip-inline-label">Tagline<textarea data-field="bio-tagline" rows="2" maxlength="180" placeholder="Dream big · stay kind · be you"></textarea></label>
        <div class="vip-inline-controls"><label class="vip-inline-label">Location (optional)<input data-field="bio-location" maxlength="60" placeholder="Your city"></label><label class="vip-inline-label">Interest or link (optional)<input data-field="bio-extra" maxlength="60" placeholder="Music, gaming…"></label></div>
        <label class="vip-inline-label">Live preview <small data-field="bio-count">0 characters</small><textarea data-field="bio-output" rows="4" readonly></textarea></label>
        <div class="vip-inline-actions"><button type="button" class="vip-inline-primary" data-action="copy-bio">Copy bio</button><button type="button" data-action="download-bio">Download .txt</button></div>
        <p class="vip-inline-message" data-field="message" aria-live="polite"></p>
      </section>
    `;
    setupBioTools(section);
    return section;
  }

  function setupFontTools(root) {
    const q = (selector) => root.querySelector(selector);
    const message = q('[data-field="message"]');
    let styleResult = "";
    let repeatResult = "";
    let textResult = "";
    let textAction = "trim";
    let selectedIndexes = [0, 0, 0];

    function fill(select, values) {
      select.replaceChildren(...values.map((label, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = label;
        return option;
      }));
    }
    fill(q('[data-field="font"]'), fonts.map((font) => font.name));
    fill(q('[data-field="frame"]'), frames.map((frame) => `${frame[0]}Name${frame[1]}`));
    fill(q('[data-field="extra"]'), extras.map((extra) => extra || "None"));

    function updateStyle() {
      const name = q('[data-field="style-input"]').value.trim();
      const indexes = [Number(q('[data-field="font"]').value) || 0, Number(q('[data-field="frame"]').value) || 0, Number(q('[data-field="extra"]').value) || 0];
      selectedIndexes = indexes;
      const index = indexes[0] * frames.length * extras.length + indexes[1] * extras.length + indexes[2];
      styleResult = name ? makeStyle(name, ...indexes) : "";
      q('[data-field="style-output"]').textContent = styleResult || "Type your name above";
      q('[data-field="style-label"]').textContent = `${fonts[indexes[0]].name} · ${index + 1} / ${styleTotal}`;
      q('[data-field="style-count"]').textContent = `Combination ${(index + 1).toLocaleString()} of ${styleTotal.toLocaleString()}`;
    }

    function updateRepeat() {
      const input = q('[data-field="repeat-input"]').value;
      const count = Math.min(MAX_REPEAT, Math.max(1, Number.parseInt(q('[data-field="repeat-count"]').value, 10) || 1));
      const countInput = q('[data-field="repeat-count"]');
      if (Number(countInput.value) > MAX_REPEAT) countInput.value = String(MAX_REPEAT);
      const kind = q('[data-field="repeat-style"]').value;
      const separator = kind === "blank" ? "\n\n" : kind === "bullet" ? "\n• " : kind === "space" ? " " : "\n";
      const estimated = input.length * count + separator.length * Math.max(0, count - 1) + (kind === "number" ? count * 8 : 0);
      if (estimated > MAX_CHARS) {
        repeatResult = "";
        q('[data-field="repeat-output"]').value = "";
        q('[data-field="repeat-status"]').textContent = "Output limit reached";
        message.textContent = "Result is too large to generate. Shorten the text or lower the repeat count.";
        return;
      }
      repeatResult = kind === "number"
        ? (input ? Array.from({ length: count }, (_, index) => `${index + 1}. ${input}`).join("\n") : "")
        : (input ? `${kind === "bullet" ? "• " : ""}${Array(count).fill(input).join(separator)}` : "");
      q('[data-field="repeat-output"]').value = repeatResult;
      q('[data-field="repeat-status"]').textContent = `${repeatResult.length.toLocaleString()} characters`;
      message.textContent = "";
    }

    function updateText() {
      const input = q('[data-field="text-input"]').value;
      const words = input.trim() ? input.trim().split(/\s+/u).length : 0;
      const lines = input ? input.split(/\r?\n/).length : 0;
      q('[data-field="text-count"]').textContent = `${input.length} characters · ${words} words · ${lines} lines`;
      textResult = transform(input, textAction);
      q('[data-field="text-output"]').value = textResult;
    }

    async function copy(value, fallbackSelector) {
      if (!value) {
        message.textContent = "Enter some text first.";
        return;
      }
      try {
        await navigator.clipboard.writeText(value);
        message.textContent = "Copied to clipboard.";
      } catch {
        const output = fallbackSelector && q(fallbackSelector);
        if (output) {
          output.focus();
          output.select();
          message.textContent = document.execCommand("copy") ? "Copied to clipboard." : "Copy failed. Select and copy the result manually.";
        } else {
          const temporary = document.createElement("textarea");
          temporary.value = value;
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.append(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          message.textContent = copied ? "Copied to clipboard." : "Copy failed. Please try again.";
        }
      }
    }

    function download(value, filename) {
      if (!value) {
        message.textContent = "Enter some text first.";
        return;
      }
      const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    q('[data-field="style-input"]').addEventListener("input", updateStyle);
    ["font", "frame", "extra"].forEach((field) => q(`[data-field="${field}"]`).addEventListener("change", updateStyle));
    q('[data-action="random-style"]').addEventListener("click", () => {
      q('[data-field="font"]').value = String(Math.floor(Math.random() * fonts.length));
      q('[data-field="frame"]').value = String(Math.floor(Math.random() * frames.length));
      q('[data-field="extra"]').value = String(Math.floor(Math.random() * extras.length));
      updateStyle();
    });
    q('[data-action="save-style"]').addEventListener("click", () => {
      const name = q('[data-field="style-input"]').value.trim();
      if (!name) {
        message.textContent = "Enter a name before saving a style.";
        return;
      }
      try {
        const favorites = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
        const safeFavorites = Array.isArray(favorites) ? favorites : [];
        safeFavorites.unshift({ name, indexes: selectedIndexes, preview: styleResult });
        localStorage.setItem(favoriteKey, JSON.stringify(safeFavorites.slice(0, 30)));
        renderFavorites();
        message.textContent = "Style saved on this device.";
      } catch {
        message.textContent = "Could not save styles in this browser.";
      }
    });
    function renderFavorites() {
      const list = q('[data-field="favorites"]');
      let favorites = [];
      try {
        const stored = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
        favorites = Array.isArray(stored) ? stored : [];
      } catch {
        favorites = [];
      }
      list.replaceChildren();
      list.hidden = favorites.length === 0;
      favorites.forEach((favorite, index) => {
        const row = document.createElement("div");
        row.className = "vip-inline-favorite";
        const restore = document.createElement("button");
        restore.type = "button";
        restore.textContent = `${favorite.name} · ${favorite.preview}`;
        restore.addEventListener("click", () => {
          q('[data-field="style-input"]').value = favorite.name;
          [q('[data-field="font"]'), q('[data-field="frame"]'), q('[data-field="extra"]')].forEach((select, position) => {
            select.value = String(favorite.indexes[position] || 0);
          });
          updateStyle();
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.setAttribute("aria-label", `Remove saved style ${favorite.name}`);
        remove.addEventListener("click", () => {
          favorites.splice(index, 1);
          localStorage.setItem(favoriteKey, JSON.stringify(favorites));
          renderFavorites();
        });
        row.append(restore, remove);
        list.append(row);
      });
    }

    q('[data-field="repeat-input"]').addEventListener("input", updateRepeat);
    q('[data-field="repeat-count"]').addEventListener("input", updateRepeat);
    q('[data-field="repeat-count"]').addEventListener("change", (event) => {
      event.target.value = String(Math.min(MAX_REPEAT, Math.max(1, Number.parseInt(event.target.value, 10) || 1)));
      updateRepeat();
    });
    q('[data-field="repeat-style"]').addEventListener("change", updateRepeat);
    root.querySelectorAll("[data-count]").forEach((button) => button.addEventListener("click", () => {
      q('[data-field="repeat-count"]').value = button.dataset.count;
      updateRepeat();
    }));
    q('[data-field="text-input"]').addEventListener("input", updateText);
    root.querySelectorAll("[data-transform]").forEach((button) => button.addEventListener("click", () => {
      textAction = button.dataset.transform;
      updateText();
    }));
    q('[data-action="decorate"]').addEventListener("click", () => {
      const prefix = q('[data-field="prefix"]').value;
      const suffix = q('[data-field="suffix"]').value;
      textResult = q('[data-field="text-input"]').value.split(/\r?\n/).map((line) => `${prefix}${line}${suffix}`).join("\n");
      q('[data-field="text-output"]').value = textResult;
      message.textContent = "Prefix and suffix applied.";
    });
    root.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => {
      switch (button.dataset.action) {
        case "copy-style": copy(styleResult); break;
        case "copy-repeat": copy(repeatResult, '[data-field="repeat-output"]'); break;
        case "download-repeat": download(repeatResult, "repeated-text.txt"); break;
        case "copy-text": copy(textResult, '[data-field="text-output"]'); break;
        case "download-text": download(textResult, "text-lab-result.txt"); break;
        default: break;
      }
    }));
    updateStyle();
    updateRepeat();
    updateText();
    renderFavorites();
  }

  function setupBioTools(root) {
    const q = (selector) => root.querySelector(selector);
    const message = q('[data-field="message"]');
    let bioText = "";
    function update() {
      const name = q('[data-field="bio-name"]').value.trim() || "Your Name";
      const tagline = q('[data-field="bio-tagline"]').value.trim() || "Write your tagline here";
      const location = q('[data-field="bio-location"]').value.trim();
      const extra = q('[data-field="bio-extra"]').value.trim();
      const layouts = {
        royal: `꧁༺ ${name} ༻꧂\n♛ ${tagline} ♛`,
        minimal: `${name}\n${tagline}`,
        cyber: `⫷ ${name} ⫸\n// ${tagline}_`,
        elegant: `✦ ${name} ✦\n${tagline}`,
        gamer: `🎮 ${name} | PLAYER\n⚡ ${tagline}`,
        creator: `✧ ${name} · CREATOR ✧\n${tagline}`,
      };
      bioText = [layouts[q('[data-field="bio-design"]').value], location && `⌖ ${location}`, extra && `✦ ${extra}`].filter(Boolean).join("\n");
      q('[data-field="bio-output"]').value = bioText;
      q('[data-field="bio-count"]').textContent = `${bioText.length} characters`;
    }
    async function copy() {
      if (!bioText) return;
      try {
        await navigator.clipboard.writeText(bioText);
        message.textContent = "Bio copied to clipboard.";
      } catch {
        const output = q('[data-field="bio-output"]');
        output.focus();
        output.select();
        message.textContent = document.execCommand("copy") ? "Bio copied to clipboard." : "Copy failed. Select and copy the preview manually.";
      }
    }
    function download() {
      const url = URL.createObjectURL(new Blob([bioText], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "profile-bio.txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    ["bio-name", "bio-tagline", "bio-location", "bio-extra"].forEach((field) => q(`[data-field="${field}"]`).addEventListener("input", update));
    q('[data-field="bio-design"]').addEventListener("change", update);
    q('[data-action="copy-bio"]').addEventListener("click", copy);
    q('[data-action="download-bio"]').addEventListener("click", download);
    update();
  }

  function routeFromPath() {
    const path = window.location.pathname.replace(/\/+$/, "");
    if (path.endsWith("/font-generator")) return "font-generator";
    if (path.endsWith("/bio-templates")) return "bio-templates";
    return "";
  }

  function syncPageTools() {
    const route = routeFromPath();
    if (route === lastRoute && document.querySelector(`[data-vip-tools-route="${route}"]`)) return;
    document.querySelectorAll("[data-vip-tools-route]").forEach((section) => section.remove());
    lastRoute = route;
    if (!route) return;
    const main = document.querySelector("main");
    if (!main) return;
    const section = route === "font-generator" ? createFontPage() : createBioPage();
    main.append(section);
  }

  function start() {
    const observer = new MutationObserver(syncPageTools);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", syncPageTools);
    syncPageTools();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
