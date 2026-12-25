// Drop your images into the photos/ folder and add an entry here:
// {
//   src: "photos/sunset.jpg",
//   title: "Evening sky",
//   category: "nature", // "nature" | "night" | "retro" | "street" | "misc"
//   date: "dec 2026",
//   camera: "Retro Pocket"
// }
const PHOTOS = [
  {
    src: "photos/bull-run-lit-tree.jpg",
    title: "Lit Tree & Truck, Bull Run Festival of Lights",
    category: "night",
    date: "dec 22, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/bull-run-entrance.jpg",
    title: "Bull Run Festival of Lights Entrance",
    category: "night",
    date: "dec 22, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/bull-run-light-tunnel.jpg",
    title: "Light Tunnel, Bull Run Festival of Lights",
    category: "night",
    date: "dec 22, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/bull-run-seasons-greetings.jpg",
    title: "Season's Greetings Mill, Bull Run Festival of Lights",
    category: "night",
    date: "dec 22, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/bull-run-santas-toy-co.jpg",
    title: "Santa's Toy Co., Bull Run Festival of Lights",
    category: "night",
    date: "dec 22, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/emerald-bay-lake-view.jpg",
    title: "Emerald Bay Overlook, South Lake Tahoe",
    category: "nature",
    date: "",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/emerald-bay-tahoe.jpg",
    title: "Inspiration Point (Emerald Bay), South Lake Tahoe",
    category: "nature",
    date: "",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/big-sur-coast.jpg",
    title: "Carmel Highlands Vista Point, Big Sur",
    category: "nature",
    date: "jul 25, 2026",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/cabrillo-bridge-163.jpg",
    title: "Route 163 from Cabrillo Bridge",
    category: "street",
    date: "",
    camera: "Fujifilm X-T30 III"
  },
  {
    src: "photos/DSCF0841.JPG",
    title: "Museum of Us, El Prado & California Tower",
    category: "street",
    date: "jul 2026",
    camera: "Fujifilm X-T30 III"
  }
];

const photoGridEl = document.getElementById("photo-grid");
const photoEmptyEl = document.getElementById("photo-empty");
const photoCountEl = document.getElementById("photo-count");
const filterButtons = document.querySelectorAll(".filter-btn");

const lightboxEl = document.getElementById("photo-lightbox");
const lightboxMetaEl = document.getElementById("lightbox-meta");
const lightboxImgEl = document.getElementById("lightbox-img");
const lightboxCaptionEl = document.getElementById("lightbox-caption");
const lightboxCameraEl = document.getElementById("lightbox-camera");
const lightboxPrevBtn = document.getElementById("lightbox-prev-btn");
const lightboxNextBtn = document.getElementById("lightbox-next-btn");
const lightboxCloseBtn = document.getElementById("lightbox-close-btn");

let currentList = [];
let currentIndex = 0;
let lastFocusedEl = null;

function renderPhotos(filter = "all") {
  currentList =
    filter === "all"
      ? PHOTOS
      : PHOTOS.filter((photo) => photo.category === filter);

  const label = currentList.length === 1 ? "photo" : "photos";
  if (photoCountEl) {
    photoCountEl.textContent = `${currentList.length} ${label}`;
  }

  photoGridEl.innerHTML = "";

  if (currentList.length === 0) {
    photoEmptyEl.hidden = false;
    return;
  }

  photoEmptyEl.hidden = true;

  currentList.forEach((photo, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "photo-card";
    button.setAttribute("aria-label", `Open photo: ${photo.title || "untitled"}`);

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title || "Photo by Abhinav Subedi";
    img.loading = "lazy";
    button.appendChild(img);

    if (photo.title || photo.date) {
      const meta = document.createElement("div");
      meta.className = "photo-card-meta";
      const titleSpan = document.createElement("span");
      titleSpan.className = "photo-card-title";
      titleSpan.textContent = photo.title || "";
      const dateSpan = document.createElement("span");
      dateSpan.className = "photo-card-date mono";
      dateSpan.textContent = photo.date || "";
      meta.append(titleSpan, dateSpan);
      button.appendChild(meta);
    }

    button.addEventListener("click", () => openLightbox(index, button));
    photoGridEl.appendChild(button);
  });
}

function showLightboxSlide(index) {
  if (currentList.length === 0) return;
  currentIndex = (index + currentList.length) % currentList.length;
  const photo = currentList[currentIndex];

  lightboxImgEl.src = photo.src;
  lightboxImgEl.alt = photo.title || "Photo by Abhinav Subedi";
  lightboxCaptionEl.textContent = photo.title || "";
  lightboxMetaEl.textContent = `${currentIndex + 1} / ${currentList.length}${photo.category ? ` · ${photo.category}` : ""}`;
  lightboxCameraEl.textContent = [photo.camera, photo.date].filter(Boolean).join(" · ");

  const hasMultiple = currentList.length > 1;
  lightboxPrevBtn.hidden = !hasMultiple;
  lightboxNextBtn.hidden = !hasMultiple;
}

function openLightbox(index, triggerEl) {
  lastFocusedEl = triggerEl;
  showLightboxSlide(index);
  lightboxEl.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxCloseBtn.focus();
}

function closeLightbox() {
  if (lightboxEl.hidden) return;
  lightboxEl.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedEl) {
    lastFocusedEl.focus();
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
    renderPhotos(filter);
  });
});

lightboxPrevBtn.addEventListener("click", () => showLightboxSlide(currentIndex - 1));
lightboxNextBtn.addEventListener("click", () => showLightboxSlide(currentIndex + 1));
lightboxCloseBtn.addEventListener("click", closeLightbox);

lightboxEl.addEventListener("click", (event) => {
  if (event.target === lightboxEl) {
    closeLightbox();
  }
});

function trapLightboxFocus(container, event) {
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
  if (lightboxEl.hidden) return;
  if (event.key === "Escape") {
    closeLightbox();
    return;
  }
  if (event.key === "ArrowLeft" && currentList.length > 1) {
    showLightboxSlide(currentIndex - 1);
  }
  if (event.key === "ArrowRight" && currentList.length > 1) {
    showLightboxSlide(currentIndex + 1);
  }
  trapLightboxFocus(lightboxEl, event);
});

renderPhotos("all");

// Shared floating Spotify mini player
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
