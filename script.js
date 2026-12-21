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
  }
];

const projectListEl = document.getElementById("project-list");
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

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

renderProjects("all");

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
