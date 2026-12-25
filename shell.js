/* Shared Command Palette (⌘K / Ctrl+K) + Interactive Terminal Drawer */
(() => {
  const isPhotosPage = window.location.pathname.endsWith("/photos.html");

  const COMMANDS = [
    // Navigation
    { group: "navigate", label: "Home", hint: "index.html", action: () => navigateTo("index.html") },
    { group: "navigate", label: "Projects", hint: "#projects", action: () => navigateTo(isPhotosPage ? "index.html#projects" : "#projects") },
    { group: "navigate", label: "Latest on GitHub", hint: "#activity", action: () => navigateTo(isPhotosPage ? "index.html#activity" : "#activity") },
    { group: "navigate", label: "Photos gallery", hint: "10 photos", action: () => navigateTo("photos.html") },
    { group: "navigate", label: "About", hint: "#about", action: () => navigateTo(isPhotosPage ? "index.html#about" : "#about") },
    { group: "navigate", label: "Story timeline", hint: "#log", action: () => navigateTo(isPhotosPage ? "index.html#log" : "#log") },
    { group: "navigate", label: "Links", hint: "#links", action: () => navigateTo(isPhotosPage ? "index.html#links" : "#links") },

    // Actions
    { group: "actions", label: "Open terminal", hint: "` or >_", action: () => openTerminal() },
    { group: "actions", label: "Scroll to top", hint: "↑", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },

    // Projects (trigger modal on index.html or jump to #projects)
    { group: "projects", label: "Lernvane", hint: "web", action: () => openProjectById("lernvane") },
    { group: "projects", label: "Pocket Spin", hint: "web", action: () => openProjectById("pocket-spin") },
    { group: "projects", label: "Scholar OS", hint: "web", action: () => openProjectById("scholar-os") },
    { group: "projects", label: "Local Shop Sites", hint: "tools", action: () => openProjectById("local-shop-sites") },
    { group: "projects", label: "Retro Pocket", hint: "mobile", action: () => openProjectById("retro-pocket") },
    { group: "projects", label: "No More Vibe Coding", hint: "tools", action: () => openProjectById("no-more-vibe-coding") },

    // External links
    { group: "links", label: "GitHub", hint: "nepaliterminal", action: () => openExternal("https://github.com/nepaliterminal") },
    { group: "links", label: "X / Twitter", hint: "@abhinavsubedi1", action: () => openExternal("https://x.com/abhinavsubedi1") },
    { group: "links", label: "TikTok", hint: "@bobalover1267", action: () => openExternal("https://www.tiktok.com/@bobalover1267") },
    { group: "links", label: "LinkedIn", hint: "in/abhinav-subedi", action: () => openExternal("https://www.linkedin.com/in/abhinav-subedi") }
  ];

  function navigateTo(target) {
    if (target.startsWith("#")) {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.location.href = target;
  }

  function openExternal(url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function openProjectById(id) {
    const el = document.getElementById(`project-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.click();
      return;
    }
    window.location.href = `index.html#projects`;
  }

  function escapeHtml(text) {
    return String(text || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function isOtherModalOpen() {
    const projectModal = document.getElementById("project-modal");
    const photoLightbox = document.getElementById("photo-lightbox");
    return Boolean(
      (projectModal && !projectModal.hidden) ||
      (photoLightbox && !photoLightbox.hidden)
    );
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      container.querySelectorAll(
        'a[href]:not([hidden]), button:not([disabled]):not([hidden]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Command Palette DOM ---------- */
  const paletteBackdrop = document.createElement("div");
  paletteBackdrop.className = "cmdk-backdrop";
  paletteBackdrop.id = "cmdk-modal";
  paletteBackdrop.hidden = true;
  paletteBackdrop.innerHTML = `
    <div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="cmdk-input-wrap">
        <span class="cmdk-prefix mono" aria-hidden="true">›</span>
        <input
          type="text"
          id="cmdk-input"
          class="cmdk-input"
          placeholder="Jump to a section, project, or link..."
          autocomplete="off"
          spellcheck="false"
          aria-label="Search commands"
        />
        <button type="button" class="modal-close cmdk-esc" id="cmdk-close-btn" aria-label="Close command palette">esc</button>
      </div>
      <div class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Available commands"></div>
      <div class="cmdk-footer mono" aria-hidden="true">
        <span>↑↓ navigate</span>
        <span>↵ run</span>
        <span>esc close</span>
      </div>
    </div>
  `;
  document.body.appendChild(paletteBackdrop);

  const cmdkInput = document.getElementById("cmdk-input");
  const cmdkList = document.getElementById("cmdk-list");
  const cmdkCloseBtn = document.getElementById("cmdk-close-btn");

  let filteredCommands = COMMANDS.slice();
  let activeIndex = 0;
  let lastPaletteTrigger = null;

  function renderPalette(query = "") {
    const q = query.trim().toLowerCase();
    filteredCommands = q
      ? COMMANDS.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.group.toLowerCase().includes(q) ||
            item.hint.toLowerCase().includes(q)
        )
      : COMMANDS.slice();

    if (activeIndex >= filteredCommands.length) activeIndex = 0;

    if (filteredCommands.length === 0) {
      cmdkList.innerHTML = `<p class="cmdk-empty mono">no matches for "${escapeHtml(query)}"</p>`;
      return;
    }

    let html = "";
    let lastGroup = "";
    filteredCommands.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += `<div class="cmdk-group mono">${escapeHtml(lastGroup)}</div>`;
      }
      const isSelected = idx === activeIndex;
      html += `
        <button
          type="button"
          class="cmdk-item${isSelected ? " is-selected" : ""}"
          data-idx="${idx}"
          role="option"
          aria-selected="${String(isSelected)}"
        >
          <span class="cmdk-item-label">${escapeHtml(item.label)}</span>
          <span class="cmdk-item-hint mono">${escapeHtml(item.hint)}</span>
        </button>`;
    });

    cmdkList.innerHTML = html;

    const buttons = cmdkList.querySelectorAll(".cmdk-item");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        runCommand(idx);
      });
    });

    const selectedEl = cmdkList.querySelector(".cmdk-item.is-selected");
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: "nearest" });
    }
  }

  function runCommand(idx) {
    const item = filteredCommands[idx];
    if (!item) return;
    closePalette(false);
    item.action();
  }

  function openPalette(triggerEl = null) {
    if (!termBackdrop.hidden) closeTerminal(false);
    lastPaletteTrigger = triggerEl || document.activeElement;
    activeIndex = 0;
    cmdkInput.value = "";
    renderPalette("");
    paletteBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    cmdkInput.focus();
  }

  function closePalette(restoreFocus = true) {
    if (paletteBackdrop.hidden) return;
    paletteBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (restoreFocus && lastPaletteTrigger && typeof lastPaletteTrigger.focus === "function") {
      lastPaletteTrigger.focus();
    }
  }

  cmdkInput.addEventListener("input", () => {
    activeIndex = 0;
    renderPalette(cmdkInput.value);
  });

  cmdkInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        activeIndex = (activeIndex + 1) % filteredCommands.length;
        renderPalette(cmdkInput.value);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
        renderPalette(cmdkInput.value);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      runCommand(activeIndex);
    }
  });

  cmdkCloseBtn.addEventListener("click", () => closePalette(true));
  paletteBackdrop.addEventListener("click", (event) => {
    if (event.target === paletteBackdrop) closePalette(true);
  });

  /* ---------- Interactive Terminal Drawer DOM ---------- */
  const termBackdrop = document.createElement("div");
  termBackdrop.className = "term-backdrop";
  termBackdrop.id = "terminal-drawer";
  termBackdrop.hidden = true;
  termBackdrop.innerHTML = `
    <div class="term-panel" role="dialog" aria-modal="true" aria-label="Interactive terminal">
      <div class="term-header">
        <span class="term-title mono">abhinav@portfolio:~</span>
        <button type="button" class="modal-close" id="term-close-btn" aria-label="Close terminal">close</button>
      </div>
      <div class="term-output mono" id="term-output" aria-live="polite"></div>
      <form class="term-form" id="term-form" autocomplete="off">
        <label for="term-input" class="term-prompt mono" aria-hidden="true">$</label>
        <input
          type="text"
          id="term-input"
          class="term-input mono"
          placeholder="type 'help' to see commands"
          spellcheck="false"
          autocomplete="off"
          aria-label="Terminal command input"
        />
      </form>
    </div>
  `;
  document.body.appendChild(termBackdrop);

  const termOutput = document.getElementById("term-output");
  const termForm = document.getElementById("term-form");
  const termInput = document.getElementById("term-input");
  const termCloseBtn = document.getElementById("term-close-btn");

  const termHistory = [];
  let historyPos = 0;
  let termBooted = false;
  let lastTermTrigger = null;

  function appendLine(text, className = "") {
    const line = document.createElement("div");
    line.className = `term-line${className ? ` ${className}` : ""}`;
    line.textContent = text;
    termOutput.appendChild(line);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function appendHtml(html, className = "") {
    const line = document.createElement("div");
    line.className = `term-line${className ? ` ${className}` : ""}`;
    line.innerHTML = html;
    termOutput.appendChild(line);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function bootTerminal() {
    if (termBooted) return;
    termBooted = true;
    appendLine("Abhinav Subedi — Portfolio Shell", "is-bright");
    appendLine("Type 'help' to list commands. Press Esc to close.", "is-dim");
    appendLine("");
  }

  async function execCommand(raw) {
    const input = raw.trim();
    if (!input) return;

    termHistory.push(input);
    historyPos = termHistory.length;
    appendLine(`$ ${input}`, "is-cmd");

    const cmd = input.toLowerCase();

    if (cmd === "help") {
      appendLine("Available commands:", "is-bright");
      appendLine("  whoami     about me");
      appendLine("  projects   apps & tools I built");
      appendLine("  skills     languages & platforms");
      appendLine("  story      how I got into coding");
      appendLine("  music      live Spotify now playing");
      appendLine("  github     live GitHub stats & recent repos");
      appendLine("  photos     open my photo gallery");
      appendLine("  links      social profiles");
      appendLine("  clear      clear terminal output");
      appendLine("  exit       close this drawer");
      return;
    }

    if (cmd === "whoami") {
      appendLine("Abhinav Subedi — 12-year-old student developer.", "is-bright");
      appendLine("I vibe code, shoot photos on a Fujifilm X-T30 III, and ship apps.");
      return;
    }

    if (cmd === "projects") {
      appendLine("  Lernvane             web     study workspace (notes -> quizzes)", "is-bright");
      appendLine("  Pocket Spin          web     iPod Classic Spotify player");
      appendLine("  Scholar OS           web     student focus dashboard + extension");
      appendLine("  Local Shop Sites     tools   zero-dependency Node site generator");
      appendLine("  Retro Pocket         mobile  Android camera app in Java (private)");
      appendLine("  No More Vibe Coding  tools   first project built by hand");
      return;
    }

    if (cmd === "skills") {
      appendLine("languages : Python, JavaScript, TypeScript, HTML, CSS, Java");
      appendLine("platforms : Vercel, GitHub Pages, Android, Chrome extensions");
      appendLine("cameras   : Fujifilm X-T30 III, Retro Pocket");
      return;
    }

    if (cmd === "story") {
      appendLine("age 8     -> started coding");
      appendLine("age 9     -> joined a class, then took a break");
      appendLine("comeback  -> started coding even more");
      appendLine("age 12    -> building and shipping lots of apps");
      return;
    }

    if (cmd === "photos") {
      appendLine("Opening photos.html ...");
      window.location.href = "photos.html";
      return;
    }

    if (cmd === "links") {
      appendHtml(`github   : <a href="https://github.com/nepaliterminal" target="_blank" rel="noopener noreferrer">github.com/nepaliterminal ↗</a>`);
      appendHtml(`x        : <a href="https://x.com/abhinavsubedi1" target="_blank" rel="noopener noreferrer">x.com/abhinavsubedi1 ↗</a>`);
      appendHtml(`tiktok   : <a href="https://www.tiktok.com/@bobalover1267" target="_blank" rel="noopener noreferrer">tiktok.com/@bobalover1267 ↗</a>`);
      appendHtml(`linkedin : <a href="https://www.linkedin.com/in/abhinav-subedi" target="_blank" rel="noopener noreferrer">linkedin.com/in/abhinav-subedi ↗</a>`);
      return;
    }

    if (cmd === "music") {
      appendLine("Checking /api/spotify ...", "is-dim");
      try {
        const res = await fetch("/api/spotify");
        if (!res.ok) throw new Error("status");
        const data = await res.json();
        if (!data.configured || !data.title) {
          appendLine("Nothing playing right now.");
          return;
        }
        const status = data.isPlaying ? "now playing" : "last played";
        appendLine(`${status}: ${data.title}${data.artist ? ` — ${data.artist}` : ""}`, "is-bright");
        if (data.songUrl) {
          appendHtml(`<a href="${escapeHtml(data.songUrl)}" target="_blank" rel="noopener noreferrer">open in Spotify ↗</a>`);
        }
      } catch {
        appendLine("Unable to reach /api/spotify right now.", "is-dim");
      }
      return;
    }

    if (cmd === "github") {
      appendLine("Checking /api/github ...", "is-dim");
      try {
        const res = await fetch("/api/github");
        if (!res.ok) throw new Error("status");
        const data = await res.json();
        appendLine(`@${data.username} · ${data.publicRepos} public repos · ${data.followers} followers`, "is-bright");
        (data.latestRepos || []).forEach((repo) => {
          appendLine(`  - ${repo.name}${repo.language ? ` (${repo.language})` : ""}`);
        });
      } catch {
        appendLine("Unable to reach /api/github right now.", "is-dim");
      }
      return;
    }

    if (cmd === "clear") {
      termOutput.innerHTML = "";
      return;
    }

    if (cmd === "exit" || cmd === "quit") {
      closeTerminal(true);
      return;
    }

    appendLine(`command not found: ${input}. Type 'help' for available commands.`, "is-dim");
  }

  function openTerminal(triggerEl = null) {
    if (!paletteBackdrop.hidden) closePalette(false);
    lastTermTrigger = triggerEl || document.activeElement;
    bootTerminal();
    termBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    termInput.focus();
  }

  function closeTerminal(restoreFocus = true) {
    if (termBackdrop.hidden) return;
    termBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (restoreFocus && lastTermTrigger && typeof lastTermTrigger.focus === "function") {
      lastTermTrigger.focus();
    }
  }

  termForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const val = termInput.value;
    termInput.value = "";
    execCommand(val);
  });

  termInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      if (termHistory.length === 0) return;
      event.preventDefault();
      historyPos = Math.max(0, historyPos - 1);
      termInput.value = termHistory[historyPos] || "";
    } else if (event.key === "ArrowDown") {
      if (termHistory.length === 0) return;
      event.preventDefault();
      historyPos = Math.min(termHistory.length, historyPos + 1);
      termInput.value = termHistory[historyPos] || "";
    }
  });

  termCloseBtn.addEventListener("click", () => closeTerminal(true));
  termBackdrop.addEventListener("click", (event) => {
    if (event.target === termBackdrop) closeTerminal(true);
  });

  /* ---------- Wire header/footer trigger buttons ---------- */
  document.querySelectorAll("[data-open-cmdk]").forEach((btn) => {
    btn.addEventListener("click", () => openPalette(btn));
  });

  document.querySelectorAll("[data-open-terminal]").forEach((btn) => {
    btn.addEventListener("click", () => openTerminal(btn));
  });

  /* ---------- Global keyboard shortcuts ---------- */
  document.addEventListener("keydown", (event) => {
    // ⌘K / Ctrl+K toggles Command Palette
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      if (isOtherModalOpen()) return;
      event.preventDefault();
      if (paletteBackdrop.hidden) {
        openPalette();
      } else {
        closePalette(true);
      }
      return;
    }

    // Backtick (`) opens Terminal when not typing in an input
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    const isTyping = tag === "input" || tag === "textarea" || document.activeElement?.isContentEditable;
    if (event.key === "`" && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping) {
      if (isOtherModalOpen() || !paletteBackdrop.hidden) return;
      event.preventDefault();
      if (termBackdrop.hidden) {
        openTerminal();
      } else {
        closeTerminal(true);
      }
      return;
    }

    if (!paletteBackdrop.hidden) {
      if (event.key === "Escape") {
        closePalette(true);
      } else {
        trapFocus(paletteBackdrop, event);
      }
      return;
    }

    if (!termBackdrop.hidden) {
      if (event.key === "Escape") {
        closeTerminal(true);
      } else {
        trapFocus(termBackdrop, event);
      }
    }
  });
})();
