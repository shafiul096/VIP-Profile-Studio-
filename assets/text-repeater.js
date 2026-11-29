(() => {
  const MAX_REPEATS = 5000;
  const MAX_OUTPUT_CHARS = 1000000;
  const styleFonts = [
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
  const styleFrames = [
    ["꧁༺ ", " ༻꧂"], ["『 ", " 』"], ["★彡 ", " 彡★"], ["✦ ", " ✦"],
    ["♛ ", " ♛"], ["༺ ", " ༻"], ["【 ", " 】"], ["ღ ", " ღ"],
    ["⫷ ", " ⫸"], ["◈ ", " ◈"], ["꧁ ", " ꧂"], ["⚡ ", " ⚡"],
  ];
  const styleSuffixes = [
    "", " ✨", " 👑", " • VIP", " ♛", " ★",
    " | Official", " ⚡", " ♡", " 💎", " ™", " 𓆩♡𓆪",
  ];
  const styleCount = styleFonts.length * styleFrames.length * styleSuffixes.length;
  const themes = ["midnight", "aurora", "rose", "gold"];
  const storageKey = "vip-profile-studio-favorite-styles";

  function stylize(text, style) {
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

  function renderStyle(text, fontIndex, frameIndex, suffixIndex) {
    const frame = styleFrames[frameIndex];
    return `${frame[0]}${stylize(text, styleFonts[fontIndex])}${styleSuffixes[suffixIndex]}${frame[1]}`;
  }

  function transformText(text, action) {
    switch (action) {
      case "upper": return text.toLocaleUpperCase();
      case "lower": return text.toLocaleLowerCase();
      case "title": return text.toLocaleLowerCase().replace(/(^|[\s-])\p{L}/gu, (part) => part.toLocaleUpperCase());
      case "alternate": return Array.from(text, (char, index) => index % 2 ? char.toLocaleLowerCase() : char.toLocaleUpperCase()).join("");
      case "reverse": return Array.from(text).reverse().join("");
      case "reverse-lines": return text.split(/\r?\n/).reverse().join("\n");
      case "trim": return text.split(/\r?\n/).map((line) => line.replace(/[ \t]+/g, " ").trim()).join("\n");
      case "unique": return [...new Set(text.split(/\r?\n/))].join("\n");
      case "sort": return text.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n");
      case "remove-empty": return text.split(/\r?\n/).filter((line) => line.trim()).join("\n");
      default: return text;
    }
  }

  function mount() {
    if (document.getElementById("vps-integrated-launcher")) return;

    const launcher = document.createElement("button");
    launcher.id = "vps-integrated-launcher";
    launcher.className = "vps-tools-launcher";
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "vps-integrated-panel");
    launcher.innerHTML = '<span aria-hidden="true">✦</span> Free VIP Tools';

    const panel = document.createElement("aside");
    panel.id = "vps-integrated-panel";
    panel.className = "vps-tools-panel";
    panel.dataset.theme = "midnight";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Free VIP Profile Studio tools");
    panel.innerHTML = `
      <header class="vps-tools-header">
        <div>
          <span class="vps-tools-eyebrow">FREE FOR EVERYONE</span>
          <h2>VIP Profile Studio</h2>
          <p>1,700+ name-style combinations plus useful profile tools.</p>
        </div>
        <div class="vps-tools-head-actions">
          <select data-field="theme" aria-label="Color theme">
            <option value="midnight">Midnight</option>
            <option value="aurora">Aurora</option>
            <option value="rose">Rose</option>
            <option value="gold">Gold</option>
          </select>
          <button type="button" class="vps-tools-close" aria-label="Close tools">×</button>
        </div>
      </header>

      <section class="vps-tools-section" aria-labelledby="vps-style-title">
        <div class="vps-tools-section-title">
          <span class="vps-tools-icon" aria-hidden="true">✧</span>
          <div><h3 id="vps-style-title">Name Style Studio</h3><p>1,728+ free font, frame and symbol combinations</p></div>
        </div>
        <label class="vps-tools-field"><span>Your name or text</span><input data-field="style-input" maxlength="120" placeholder="Type a name to preview styles"></label>
        <div class="vps-tools-row vps-style-selectors">
          <label class="vps-tools-field"><span>Font</span><select data-field="font"></select></label>
          <label class="vps-tools-field"><span>Frame</span><select data-field="frame"></select></label>
          <label class="vps-tools-field"><span>Extra</span><select data-field="suffix"></select></label>
        </div>
        <div class="vps-style-preview"><span data-field="style-label">PREVIEW</span><output data-field="style-output" aria-live="polite">Type a name above</output></div>
        <div class="vps-tools-actions">
          <button type="button" data-action="random-style">Surprise me</button>
          <button type="button" data-action="save-style">☆ Save style</button>
          <button type="button" class="vps-tools-primary" data-action="copy-style">Copy style</button>
        </div>
        <div class="vps-style-saved" data-field="saved-styles" hidden></div>
        <p class="vps-tools-count" data-field="style-count">Showing style combination 1 of 1,728</p>
      </section>

      <section class="vps-tools-section" aria-labelledby="vps-repeat-title">
        <div class="vps-tools-section-title">
          <span class="vps-tools-icon" aria-hidden="true">↟</span>
          <div><h3 id="vps-repeat-title">Text Repeater</h3><p>Repeat a name or message up to 5,000 times</p></div>
        </div>
        <label class="vps-tools-field"><span>Text to repeat</span><textarea data-field="repeat-input" rows="2" maxlength="1000" placeholder="Enter your name or text"></textarea></label>
        <div class="vps-tools-row">
          <label class="vps-tools-field"><span>Repeat count</span><input data-field="repeat-count" type="number" min="1" max="5000" value="100" step="1" inputmode="numeric"></label>
          <label class="vps-tools-field"><span>Line style</span><select data-field="repeat-separator"><option value="newline">New line</option><option value="blank">Blank line</option><option value="bullet">Bullet •</option><option value="number">Numbered</option><option value="space">Inline space</option></select></label>
        </div>
        <div class="vps-tools-quick-counts" aria-label="Quick repeat counts">
          <button type="button" data-count="100">100</button><button type="button" data-count="200">200</button>
          <button type="button" data-count="500">500</button><button type="button" data-count="1000">1,000</button><span>quick count</span>
        </div>
        <label class="vps-tools-field"><span>Preview <small data-field="repeat-status" aria-live="polite">0 characters</small></span><textarea data-field="repeat-output" rows="4" readonly placeholder="Repeated text preview"></textarea></label>
        <div class="vps-tools-actions"><button type="button" data-action="copy-repeat">Copy repeated text</button><button type="button" data-action="download-repeat">Download .txt</button></div>
      </section>

      <section class="vps-tools-section" aria-labelledby="vps-text-title">
        <div class="vps-tools-section-title">
          <span class="vps-tools-icon" aria-hidden="true">Aa</span>
          <div><h3 id="vps-text-title">Text Lab</h3><p>Transform, clean and organize your text</p></div>
        </div>
        <label class="vps-tools-field"><span>Text to edit <small data-field="text-count" aria-live="polite">0 chars · 0 words · 0 lines</small></span><textarea data-field="text-input" rows="3" maxlength="5000" placeholder="Paste or type your text"></textarea></label>
        <div class="vps-text-tool-grid">
          <button type="button" data-transform="upper">UPPERCASE</button><button type="button" data-transform="lower">lowercase</button>
          <button type="button" data-transform="title">Title Case</button><button type="button" data-transform="alternate">aLtErNaTe</button>
          <button type="button" data-transform="reverse">Reverse text</button><button type="button" data-transform="reverse-lines">Reverse lines</button>
          <button type="button" data-transform="trim">Clean spaces</button><button type="button" data-transform="unique">Unique lines</button>
          <button type="button" data-transform="remove-empty">Remove blank</button><button type="button" data-transform="sort">Sort lines</button>
        </div>
        <div class="vps-tools-row vps-text-decorate">
          <label class="vps-tools-field"><span>Prefix</span><input data-field="prefix" maxlength="80" placeholder="Optional"></label>
          <label class="vps-tools-field"><span>Suffix</span><input data-field="text-suffix" maxlength="80" placeholder="Optional"></label>
          <button type="button" data-action="decorate-text">Apply</button>
        </div>
        <label class="vps-tools-field"><span>Result</span><textarea data-field="text-output" rows="3" readonly placeholder="Choose a tool or type above"></textarea></label>
        <div class="vps-tools-actions"><button type="button" class="vps-tools-primary" data-action="copy-text">Copy result</button><button type="button" data-action="download-text">Download .txt</button></div>
      </section>

      <section class="vps-tools-section" aria-labelledby="vps-bio-title">
        <div class="vps-tools-section-title">
          <span class="vps-tools-icon" aria-hidden="true">♡</span>
          <div><h3 id="vps-bio-title">Profile Bio Builder</h3><p>Build a ready-to-copy profile in seconds</p></div>
        </div>
        <div class="vps-tools-row">
          <label class="vps-tools-field"><span>Display name</span><input data-field="bio-name" maxlength="80" placeholder="Your name"></label>
          <label class="vps-tools-field"><span>Design</span><select data-field="bio-design"><option value="royal">Royal</option><option value="minimal">Minimal</option><option value="cyber">Cyber</option><option value="elegant">Elegant</option><option value="gamer">Gamer</option><option value="creator">Creator</option></select></label>
        </div>
        <label class="vps-tools-field"><span>Tagline or about you</span><textarea data-field="bio-tagline" rows="2" maxlength="180" placeholder="Dream big · stay kind · be you"></textarea></label>
        <div class="vps-tools-row">
          <label class="vps-tools-field"><span>Location (optional)</span><input data-field="bio-location" maxlength="60" placeholder="Your city"></label>
          <label class="vps-tools-field"><span>Hobby / link text (optional)</span><input data-field="bio-extra" maxlength="60" placeholder="Music, gaming…"></label>
        </div>
        <label class="vps-tools-field"><span>Live bio preview <small data-field="bio-count" aria-live="polite">0 characters</small></span><textarea data-field="bio-output" rows="4" readonly></textarea></label>
        <div class="vps-tools-actions"><button type="button" class="vps-tools-primary" data-action="copy-bio">Copy bio</button><button type="button" data-action="download-bio">Download .txt</button></div>
      </section>
      <p class="vps-tools-message" data-field="message" aria-live="polite"></p>
      <p class="vps-tools-footer">All tools are free. Your text stays in your browser and is not uploaded.</p>
    `;

    document.body.append(launcher, panel);
    const q = (selector) => panel.querySelector(selector);
    const message = q('[data-field="message"]');
    let styleResult = "";
    let repeatResult = "";
    let textResult = "";
    let bioResult = "";
    let textAction = "trim";
    let styleIndexes = [0, 0, 0];

    function populate(select, values) {
      select.replaceChildren(...values.map((label, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = label;
        return option;
      }));
    }
    populate(q('[data-field="font"]'), styleFonts.map((font) => font.name));
    populate(q('[data-field="frame"]'), styleFrames.map((frame) => `${frame[0]}Name${frame[1]}`));
    populate(q('[data-field="suffix"]'), styleSuffixes.map((suffix) => suffix || "None"));

    function updateStyle() {
      const name = q('[data-field="style-input"]').value.trim();
      const font = Number(q('[data-field="font"]').value) || 0;
      const frame = Number(q('[data-field="frame"]').value) || 0;
      const suffix = Number(q('[data-field="suffix"]').value) || 0;
      styleIndexes = [font, frame, suffix];
      const index = font * styleFrames.length * styleSuffixes.length + frame * styleSuffixes.length + suffix;
      styleResult = name ? renderStyle(name, font, frame, suffix) : "";
      q('[data-field="style-output"]').textContent = styleResult || "Type a name above";
      q('[data-field="style-label"]').textContent = `${styleFonts[font].name} · FRAME ${frame + 1} · ${index + 1} / ${styleCount}`;
      q('[data-field="style-count"]').textContent = `Showing style combination ${(index + 1).toLocaleString()} of ${styleCount.toLocaleString()}`;
    }

    function updateRepeat() {
      const input = q('[data-field="repeat-input"]').value;
      const countField = q('[data-field="repeat-count"]');
      const count = Math.min(MAX_REPEATS, Math.max(1, Number.parseInt(countField.value, 10) || 1));
      const separatorType = q('[data-field="repeat-separator"]').value;
      const separator = separatorType === "blank" ? "\n\n" : separatorType === "bullet" ? "\n• " : separatorType === "space" ? " " : "\n";
      const totalSize = input.length * count + separator.length * Math.max(0, count - 1) + (separatorType === "number" ? count * 8 : 0);
      if (Number(countField.value) > MAX_REPEATS) countField.value = String(MAX_REPEATS);
      if (totalSize > MAX_OUTPUT_CHARS) {
        repeatResult = "";
        q('[data-field="repeat-output"]').value = "";
        q('[data-field="repeat-status"]').textContent = "Output limit reached";
        message.textContent = "This result is too large to generate. Shorten the text or lower the repeat count.";
        return;
      }
      if (separatorType === "number") {
        repeatResult = input ? Array.from({ length: count }, (_, index) => `${index + 1}. ${input}`).join("\n") : "";
      } else {
        repeatResult = input ? `${separatorType === "bullet" ? "• " : ""}${Array(count).fill(input).join(separator)}` : "";
      }
      q('[data-field="repeat-output"]').value = repeatResult;
      q('[data-field="repeat-status"]').textContent = `${repeatResult.length.toLocaleString()} characters`;
      message.textContent = "";
    }

    function updateTextCount() {
      const text = q('[data-field="text-input"]').value;
      const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
      const lines = text ? text.split(/\r?\n/).length : 0;
      q('[data-field="text-count"]').textContent = `${text.length} chars · ${words} words · ${lines} lines`;
      textResult = transformText(text, textAction);
      q('[data-field="text-output"]').value = textResult;
    }

    function updateBio() {
      const name = q('[data-field="bio-name"]').value.trim() || "Your Name";
      const tagline = q('[data-field="bio-tagline"]').value.trim() || "Write your tagline here";
      const location = q('[data-field="bio-location"]').value.trim();
      const extra = q('[data-field="bio-extra"]').value.trim();
      const design = q('[data-field="bio-design"]').value;
      const layouts = {
        royal: `꧁༺ ${name} ༻꧂\n♛ ${tagline} ♛`,
        minimal: `${name}\n${tagline}`,
        cyber: `⫷ ${name} ⫸\n// ${tagline}_`,
        elegant: `✦ ${name} ✦\n${tagline}`,
        gamer: `🎮 ${name} | PLAYER\n⚡ ${tagline}`,
        creator: `✧ ${name} · CREATOR ✧\n${tagline}`,
      };
      bioResult = [layouts[design], location && `⌖ ${location}`, extra && `✦ ${extra}`].filter(Boolean).join("\n");
      q('[data-field="bio-output"]').value = bioResult;
      q('[data-field="bio-count"]').textContent = `${bioResult.length} characters`;
    }

    function getFavorites() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
        return Array.isArray(saved) ? saved.filter((item) => item && typeof item.name === "string" && Array.isArray(item.indexes)) : [];
      } catch {
        return [];
      }
    }

    function renderFavorites() {
      const container = q('[data-field="saved-styles"]');
      container.replaceChildren();
      const favorites = getFavorites();
      container.hidden = favorites.length === 0;
      favorites.forEach((favorite, favoriteIndex) => {
        const row = document.createElement("div");
        row.className = "vps-saved-row";
        const restore = document.createElement("button");
        restore.type = "button";
        restore.className = "vps-saved-style";
        restore.textContent = `${favorite.name} · ${favorite.preview}`;
        restore.addEventListener("click", () => {
          q('[data-field="style-input"]').value = favorite.name;
          [q('[data-field="font"]'), q('[data-field="frame"]'), q('[data-field="suffix"]')].forEach((select, index) => {
            select.value = String(favorite.indexes[index] || 0);
          });
          updateStyle();
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "vps-remove-saved";
        remove.setAttribute("aria-label", `Remove saved style ${favorite.name}`);
        remove.textContent = "×";
        remove.addEventListener("click", () => {
          const next = getFavorites();
          next.splice(favoriteIndex, 1);
          localStorage.setItem(storageKey, JSON.stringify(next));
          renderFavorites();
        });
        row.append(restore, remove);
        container.append(row);
      });
    }

    async function copy(value, fallbackSelector) {
      if (!value) {
        message.textContent = "Add some text first.";
        return;
      }
      try {
        await navigator.clipboard.writeText(value);
        message.textContent = "Copied to clipboard.";
      } catch {
        const source = fallbackSelector && q(fallbackSelector);
        if (source && "select" in source) {
          source.focus();
          source.select();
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
        message.textContent = "Add some text first.";
        return;
      }
      const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function setOpen(open) {
      panel.hidden = !open;
      launcher.setAttribute("aria-expanded", String(open));
      if (open) q('[data-field="style-input"]').focus();
    }

    launcher.addEventListener("click", () => setOpen(panel.hidden));
    q(".vps-tools-close").addEventListener("click", () => {
      setOpen(false);
      launcher.focus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        launcher.focus();
      }
    });
    q('[data-field="theme"]').addEventListener("change", (event) => {
      if (themes.includes(event.target.value)) panel.dataset.theme = event.target.value;
    });
    q('[data-field="style-input"]').addEventListener("input", updateStyle);
    ["font", "frame", "suffix"].forEach((field) => q(`[data-field="${field}"]`).addEventListener("change", updateStyle));
    q('[data-action="random-style"]').addEventListener("click", () => {
      q('[data-field="font"]').value = String(Math.floor(Math.random() * styleFonts.length));
      q('[data-field="frame"]').value = String(Math.floor(Math.random() * styleFrames.length));
      q('[data-field="suffix"]').value = String(Math.floor(Math.random() * styleSuffixes.length));
      updateStyle();
    });
    q('[data-action="save-style"]').addEventListener("click", () => {
      const name = q('[data-field="style-input"]').value.trim();
      if (!name) {
        message.textContent = "Type a name before saving a style.";
        return;
      }
      const favorites = getFavorites();
      if (!favorites.some((item) => item.name === name && item.indexes.join(",") === styleIndexes.join(","))) {
        favorites.unshift({ name, indexes: styleIndexes, preview: styleResult });
        localStorage.setItem(storageKey, JSON.stringify(favorites.slice(0, 30)));
      }
      renderFavorites();
      message.textContent = "Style saved on this device.";
    });
    q('[data-field="repeat-input"]').addEventListener("input", updateRepeat);
    q('[data-field="repeat-count"]').addEventListener("input", updateRepeat);
    q('[data-field="repeat-count"]').addEventListener("change", (event) => {
      event.target.value = String(Math.min(MAX_REPEATS, Math.max(1, Number.parseInt(event.target.value, 10) || 1)));
      updateRepeat();
    });
    q('[data-field="repeat-separator"]').addEventListener("change", updateRepeat);
    panel.querySelectorAll("[data-count]").forEach((button) => button.addEventListener("click", () => {
      q('[data-field="repeat-count"]').value = button.dataset.count;
      updateRepeat();
    }));
    q('[data-field="text-input"]').addEventListener("input", updateTextCount);
    panel.querySelectorAll("[data-transform]").forEach((button) => button.addEventListener("click", () => {
      textAction = button.dataset.transform;
      updateTextCount();
      message.textContent = "Text updated.";
    }));
    q('[data-action="decorate-text"]').addEventListener("click", () => {
      const input = q('[data-field="text-input"]').value;
      const prefix = q('[data-field="prefix"]').value;
      const suffix = q('[data-field="text-suffix"]').value;
      textResult = input.split(/\r?\n/).map((line) => `${prefix}${line}${suffix}`).join("\n");
      q('[data-field="text-output"]').value = textResult;
      message.textContent = "Prefix and suffix applied.";
    });
    ["bio-name", "bio-tagline", "bio-location", "bio-extra"].forEach((field) => q(`[data-field="${field}"]`).addEventListener("input", updateBio));
    q('[data-field="bio-design"]').addEventListener("change", updateBio);
    panel.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => {
      message.textContent = "";
      switch (button.dataset.action) {
        case "copy-style": copy(styleResult); break;
        case "copy-repeat": copy(repeatResult, '[data-field="repeat-output"]'); break;
        case "download-repeat": download(repeatResult, "repeated-text.txt"); break;
        case "copy-text": copy(textResult, '[data-field="text-output"]'); break;
        case "download-text": download(textResult, "text-lab-result.txt"); break;
        case "copy-bio": copy(bioResult, '[data-field="bio-output"]'); break;
        case "download-bio": download(bioResult, "profile-bio.txt"); break;
        default: break;
      }
    }));

    updateStyle();
    updateRepeat();
    updateTextCount();
    updateBio();
    renderFavorites();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
