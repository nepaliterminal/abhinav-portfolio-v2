// Real project details synced from github.com/nepaliterminal
const PROJECTS = [
  {
    id: "lernvane",
    name: "Lernvane",
    category: "web",
    year: "2026",
    summary: "Mobile-first study workspace that turns class notes into quizzes and flashcards.",
    details:
      "Lernvane is a study workspace designed for Safari and desktop browsers. It turns class notes into quizzes and flashcards with a grounded study-set generator, optional Google sign-in, and a free demo to try.",
    learned:
      "Shipping a full-stack web app with auth, server-verified sessions, and a responsive mobile-first workspace.",
    stack: "TypeScript · HTML · CSS · Vercel",
    demoUrl: "https://cramly-inky.vercel.app",
    codeUrl: "https://github.com/nepaliterminal/Lernvane"
  },
  {
    id: "pocket-spin",
    name: "Pocket Spin",
    category: "web",
    year: "2026",
    summary: "Nostalgic iPod Classic-inspired Spotify player with a working click wheel for web and Android.",
    details:
      "Pocket Spin pairs a tactile, keyboard-accessible iPod click wheel with Spotify's Web API and Web Playback SDK. Browse playlists, search songs, view album art, switch to fullscreen, or sideload it as an Android APK. Also includes a silent offline demo mode.",
    learned:
      "OAuth Authorization Code + PKCE, Spotify Web Playback SDK, refresh-token renewal, and wrapping a web UI into an Android app.",
    stack: "JavaScript · HTML · CSS · Android WebView",
    demoUrl: "https://pocketspin100.vercel.app",
    codeUrl: "https://github.com/nepaliterminal/pocket-spin-player"
  },
  {
    id: "scholar-os",
    name: "Scholar OS",
    category: "web",
    year: "2026",
    summary: "Local-first student dashboard with a connected Chrome extension for protected focus sessions.",
    details:
      "Scholar OS combines homework, tests, focus timers, streaks, seven-day focus analytics, and distraction blocking synced between the dashboard and a companion Chrome extension. It even supports local study note capture and flashcards.",
    learned:
      "Syncing state between a web dashboard and a browser extension, tracking focus metrics, and building local-first student tools.",
    stack: "JavaScript · Chrome Extension · Local-first",
    demoUrl: "",
    codeUrl: "https://github.com/nepaliterminal/scholar-os"
  },
  {
    id: "local-shop-sites",
    name: "Local Shop Sites",
    category: "tools",
    year: "2026",
    summary: "Zero-dependency Node generator that turns JSON files into single-page demo sites for local shops.",
    details:
      "Give it one JSON file per neighborhood business and it outputs GitHub Pages-ready HTML with inline styles, opening hours, and automated validation tests — no installs or bundlers required.",
    learned:
      "Deterministic static site generation, Node.js scripting, input validation, and writing built-in Node tests.",
    stack: "Node.js · JavaScript · HTML · CSS",
    demoUrl: "",
    codeUrl: "https://github.com/nepaliterminal/local-shop-sites"
  },
  {
    id: "retro-pocket",
    name: "Retro Pocket",
    category: "mobile",
    year: "2026",
    summary: "Retro-styled Android camera app built in Java.",
    details:
      "Retro Pocket is an Android camera app focused on giving phone photos a nostalgic, pocket-camera feel. The source repository is currently private.",
    learned:
      "Working with native Android project structure and Java to build a mobile camera experience.",
    stack: "Java · Android",
    demoUrl: "",
    codeUrl: ""
  },
  {
    id: "no-more-vibe-coding",
    name: "No More Vibe Coding",
    category: "tools",
    year: "2025",
    summary: "My first project written completely by hand without vibe coding.",
    details:
      "A throwback experiment where I challenged myself to build and style a page from scratch without AI help, just to lock in the fundamentals.",
    learned:
      "Writing CSS layout rules by hand, debugging my own code, and appreciating how fast fundamentals compound.",
    stack: "HTML · CSS · Vercel",
    demoUrl: "https://nomorevibecoding.vercel.app",
    codeUrl: "https://github.com/nepaliterminal/nomorevibecoding"
  }
];

const projectListEl = document.getElementById("project-list");
const projectCountEl = document.getElementById("project-count");
const filterButtons = document.querySelectorAll(".filter-btn");

const modalEl = document.getElementById("project-modal");
const modalMetaEl = document.getElementById("modal-meta");
const modalTitleEl = document.getElementById("modal-title");
const modalDescEl = document.getElementById("modal-desc");
const modalLearnedEl = document.getElementById("modal-learned");
const modalStackEl = document.getElementById("modal-stack");
const modalDemoLink = document.getElementById("modal-demo-link");
const modalCodeLink = document.getElementById("modal-code-link");
const modalCloseBtn = document.getElementById("modal-close-btn");

let lastFocusedButton = null;

function renderProjects(filter = "all") {
  const filtered =
    filter === "all"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === filter);

  if (projectCountEl) {
    const label = filtered.length === 1 ? "project" : "projects";
    projectCountEl.textContent = `${filtered.length} ${label}`;
  }

  projectListEl.innerHTML = "";

  filtered.forEach((project) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "project-row";
    row.id = `project-${project.id}`;
    row.setAttribute("aria-label", `View details for ${project.name}`);

    row.innerHTML = `
      <div class="project-main">
        <div class="project-name">
          <span>${project.name}</span>
          <span class="project-tag">${project.category}</span>
        </div>
        <p class="project-summary">${project.summary}</p>
        <span class="project-stack">${project.stack}</span>
      </div>
      <span class="project-year">${project.year}</span>
    `;

    row.addEventListener("click", () => openModal(project, row));
    projectListEl.appendChild(row);
  });
}

function openModal(project, triggerEl) {
  lastFocusedButton = triggerEl;
  modalMetaEl.textContent = `${project.category} · ${project.year}`;
  modalTitleEl.textContent = project.name;
  modalDescEl.textContent = project.details;
  modalLearnedEl.textContent = project.learned;
  modalStackEl.textContent = project.stack;

  const hasLinks = Boolean(project.demoUrl || project.codeUrl);
  modalDemoLink.parentElement.hidden = !hasLinks;

  if (project.demoUrl) {
    modalDemoLink.href = project.demoUrl;
    modalDemoLink.hidden = false;
  } else {
    modalDemoLink.hidden = true;
  }

  if (project.codeUrl) {
    modalCodeLink.href = project.codeUrl;
    modalCodeLink.hidden = false;
  } else {
    modalCodeLink.hidden = true;
  }

  modalEl.hidden = false;
  document.body.style.overflow = "hidden";
  modalCloseBtn.focus();
}

function closeModal() {
  if (modalEl.hidden) return;
  modalEl.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedButton) {
    lastFocusedButton.focus();
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderProjects(filter);
  });
});

modalCloseBtn.addEventListener("click", closeModal);

modalEl.addEventListener("click", (event) => {
  if (event.target === modalEl) {
    closeModal();
  }
});

function trapModalFocus(container, event) {
  if (event.key !== "Tab") return;
  const focusable = Array.from(
    container.querySelectorAll(
      'a[href]:not([hidden]), button:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])'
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

document.addEventListener("keydown", (event) => {
  if (modalEl.hidden) return;
  if (event.key === "Escape") {
    closeModal();
    return;
  }
  trapModalFocus(modalEl, event);
});

renderProjects("all");

// Active navigation link highlighting on scroll
const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && observedSections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  observedSections.forEach((section) => observer.observe(section));
}

// Live GitHub stats & latest pushed public repos (backed by /api/github)
const statReposEl = document.getElementById("stat-repos");
const statFollowersEl = document.getElementById("stat-followers");
const repoGridEl = document.getElementById("repo-grid");

function formatRelativeDate(isoString) {
  if (!isoString) return "";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function loadGitHub() {
  if (!repoGridEl) return;

  try {
    const res = await fetch("/api/github");
    if (!res.ok) throw new Error("GitHub endpoint failed");
    const data = await res.json();

    if (statReposEl && typeof data.publicRepos === "number") {
      statReposEl.textContent = String(data.publicRepos);
    }
    if (statFollowersEl && typeof data.followers === "number") {
      statFollowersEl.textContent = String(data.followers);
    }

    const repos = Array.isArray(data.latestRepos) ? data.latestRepos : [];
    if (repos.length === 0) {
      repoGridEl.innerHTML = `<p class="repo-loading mono">no public repos found.</p>`;
      return;
    }

    repoGridEl.innerHTML = repos
      .map(
        (repo) => `
        <a
          href="${escapeHtml(repo.url)}"
          class="repo-card"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <div class="repo-card-top">
              <h3 class="repo-name">${escapeHtml(repo.name)}</h3>
              <span class="repo-date">${escapeHtml(formatRelativeDate(repo.pushedAt))}</span>
            </div>
            <p class="repo-desc">${escapeHtml(repo.description)}</p>
          </div>
          <div class="repo-meta">
            <span>${escapeHtml(repo.language || "code")}</span>
            <span>↗</span>
          </div>
        </a>`
      )
      .join("");
  } catch {
    repoGridEl.innerHTML = `<p class="repo-loading mono">unable to load live repos right now.</p>`;
  }
}

loadGitHub();

// Spotify Now Playing (backed by /api/spotify serverless function on Vercel)
const spotifyWidget = document.getElementById("spotify-widget");
const spotifyLabel = document.getElementById("spotify-label");
const spotifyTrackLink = document.getElementById("spotify-track-link");
const spotifyArt = document.getElementById("spotify-art");
const spotifyArtFallback = document.getElementById("spotify-art-fallback");
const spotifyTitle = document.getElementById("spotify-title");
const spotifyArtist = document.getElementById("spotify-artist");

function setSpotifyEmpty(labelText, statusText) {
  spotifyWidget.classList.remove("is-playing");
  spotifyLabel.textContent = labelText;
  spotifyTitle.textContent = statusText;
  spotifyArtist.textContent = "";
  spotifyArtist.hidden = true;
  spotifyArt.hidden = true;
  spotifyArt.removeAttribute("src");
  spotifyArtFallback.hidden = false;
  spotifyTrackLink.setAttribute("aria-disabled", "true");
  spotifyTrackLink.removeAttribute("href");
}

async function loadSpotify() {
  if (!spotifyWidget) return;

  try {
    const res = await fetch("/api/spotify");
    if (!res.ok) {
      setSpotifyEmpty("spotify", "not connected");
      return;
    }

    const data = await res.json();

    if (!data.configured || !data.title) {
      setSpotifyEmpty("spotify", "not playing");
      return;
    }

    spotifyWidget.classList.toggle("is-playing", Boolean(data.isPlaying));
    spotifyLabel.textContent = data.isPlaying ? "now playing" : "last played";
    spotifyTitle.textContent = data.title;

    if (data.artist) {
      spotifyArtist.textContent = data.artist;
      spotifyArtist.hidden = false;
    } else {
      spotifyArtist.textContent = "";
      spotifyArtist.hidden = true;
    }

    if (data.albumImageUrl) {
      spotifyArt.src = data.albumImageUrl;
      spotifyArt.alt = data.album ? `${data.album} cover` : "";
      spotifyArt.hidden = false;
      spotifyArtFallback.hidden = true;
    } else {
      spotifyArt.hidden = true;
      spotifyArtFallback.hidden = false;
    }

    if (data.songUrl) {
      spotifyTrackLink.href = data.songUrl;
      spotifyTrackLink.setAttribute("aria-disabled", "false");
    } else {
      spotifyTrackLink.setAttribute("aria-disabled", "true");
      spotifyTrackLink.removeAttribute("href");
    }
  } catch {
    setSpotifyEmpty("spotify", "not connected");
  }
}

loadSpotify();
window.setInterval(loadSpotify, 30000);
