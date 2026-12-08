import { parseVideoUrl } from "./video.js";

const grid = document.querySelector("#film-grid");
const filters = document.querySelector("#filters");
const count = document.querySelector("#work-count");
const dialog = document.querySelector("#player-dialog");
const videoFrame = document.querySelector("#video-frame");
const dialogHeading = document.querySelector("#dialog-heading");
const videoSource = document.querySelector("#video-source");
const projectSource = document.querySelector("#project-source");
const videoPlatform = document.querySelector("#video-platform");

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

function safeWebUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function safeImageUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function setHero(hero = {}) {
  const kicker = document.querySelector("#hero-kicker");
  const title = document.querySelector("#hero-title");
  const description = document.querySelector("#hero-description");
  const poster = document.querySelector("#hero-poster");
  const playButton = document.querySelector("#hero-play");
  const note = document.querySelector("#hero-reel-note");
  const reelLabel = document.querySelector("#hero-reel-label");

  kicker.textContent = hero.kicker || "A portfolio in motion";
  const headline = Array.isArray(hero.headline)
    ? hero.headline.slice(0, 2).map((line) => String(line || ""))
    : String(hero.headline || "Stories in\nmotion.").split("\n").slice(0, 2);
  title.replaceChildren(document.createTextNode(headline[0] || "Stories in"));
  if (headline[1]) {
    title.append(document.createElement("br"));
    const emphasis = document.createElement("em");
    emphasis.textContent = headline[1];
    title.append(emphasis);
  }
  description.textContent = hero.description || "Film work by Yosun Chang.";

  const posterUrl = safeImageUrl(hero.poster);
  if (posterUrl) {
    poster.src = posterUrl;
    poster.alt = hero.posterAlt || "Selected film still";
  }

  const hasReel = Boolean(parseVideoUrl(hero.reelUrl));
  playButton.dataset.videoUrl = hero.reelUrl || "";
  playButton.dataset.videoTitle = hero.reelLabel || "Director’s reel";
  playButton.hidden = !hasReel;
  note.hidden = hasReel;
  reelLabel.textContent = hasReel ? "DIRECTOR’S REEL" : "REEL / SOON";
}

function projectCard(project) {
  const title = escapeHtml(project.title || "Untitled film");
  const category = escapeHtml(project.category || "Film");
  const descriptor = escapeHtml(project.descriptor || project.category || "Film");
  const description = escapeHtml(project.description || "");
  const poster = safeImageUrl(project.poster);
  const posterAlt = escapeHtml(project.posterAlt || `${project.title || "Film"} still`);
  const video = parseVideoUrl(project.videoUrl);
  const projectUrl = safeWebUrl(project.projectUrl);
  const sourceUrl = safeWebUrl(project.sourceUrl);
  const projectLabel = escapeHtml(project.projectLabel || "Project page");
  const isAperture = project.id === "aperture-xprize-trailer";

  const artwork = poster
    ? `<div class="film-card__art"><img src="${escapeHtml(poster)}" alt="${posterAlt}" loading="lazy" /></div>`
    : `<div class="film-card__art film-card__art--aperture" role="img" aria-label="APERTURE XPRIZE trailer artwork"><span class="aperture-ring aperture-ring--one"></span><span class="aperture-ring aperture-ring--two"></span><span class="aperture-ring aperture-ring--three"></span><span class="aperture-word">APERTURE</span><span class="aperture-caption">XPRIZE / TRAILER</span></div>`;

  const mainAction = video
    ? `<button class="film-card__action film-card__action--play" type="button" aria-label="Watch ${title}" data-play-video="${escapeHtml(project.videoUrl)}" data-video-title="${title}" data-project-url="${escapeHtml(projectUrl)}"><span class="play-icon" aria-hidden="true">▶</span> Watch film</button>`
    : projectUrl
      ? `<a class="film-card__action film-card__action--play" href="${escapeHtml(projectUrl)}" target="_blank" rel="noreferrer">${projectLabel}</a>`
      : "";

  const sourceAction = sourceUrl
    ? `<a class="film-card__source" href="${escapeHtml(sourceUrl)}" aria-label="View ${title} on Clay" target="_blank" rel="noreferrer">Clay film page</a>`
    : "";

  return `
    <article class="film-card${isAperture ? " film-card--featured" : ""}" data-category="${category}">
      <div class="film-card__visual">
        ${artwork}
        ${video ? `<button class="film-card__overlay-play" type="button" data-play-video="${escapeHtml(project.videoUrl)}" data-video-title="${title}" data-project-url="${escapeHtml(projectUrl)}" aria-label="Play ${title}"><span aria-hidden="true">▶</span></button>` : ""}
        <span class="film-card__format">${descriptor}</span>
      </div>
      <div class="film-card__body">
        <div class="film-card__meta"><span>${category}</span><span class="film-card__meta-rule"></span><span>Yosun Chang</span></div>
        <h3>${title}</h3>
        ${description ? `<p class="film-card__description">${description}</p>` : ""}
        <div class="film-card__links">${mainAction}${sourceAction}</div>
      </div>
    </article>`;
}

function renderProjects(projects, activeCategory = "All") {
  const visible = activeCategory === "All"
    ? projects
    : projects.filter((project) => project.category === activeCategory);

  grid.innerHTML = visible.length
    ? visible.map(projectCard).join("")
    : '<p class="loading-note">No projects in this category yet.</p>';
  count.textContent = `${String(visible.length).padStart(2, "0")} ${visible.length === 1 ? "project" : "projects"}`;
}

function renderFilters(projects) {
  const categories = ["All", ...new Set(projects.map((project) => project.category).filter(Boolean))];
  filters.innerHTML = categories.map((category, index) => `
    <button class="filter-button${index === 0 ? " is-active" : ""}" type="button" data-category="${escapeHtml(category)}" aria-pressed="${index === 0}">
      ${escapeHtml(category)}
    </button>`).join("");

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    filters.querySelectorAll(".filter-button").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderProjects(projects, button.dataset.category);
  });
}

function openVideo(rawUrl, title, sourceUrl = "") {
  const parsed = parseVideoUrl(rawUrl);
  if (!parsed) return;

  dialogHeading.textContent = title || "Film";
  videoFrame.title = `${title || "Film"} video player`;
  videoFrame.src = parsed.embedUrl;
  videoSource.href = parsed.watchUrl;
  videoPlatform.textContent = parsed.platform.toUpperCase();
  const safeSource = safeWebUrl(sourceUrl);
  projectSource.hidden = !safeSource;
  if (safeSource) projectSource.href = safeSource;
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-play-video]");
  if (button) {
    openVideo(button.dataset.videoUrl, button.dataset.videoTitle, button.dataset.projectUrl);
  }
});

document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  videoFrame.src = "";
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelector("#menu-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const mobileNav = document.querySelector("#mobile-nav");
  const isOpen = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!isOpen));
  button.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mobileNav.hidden = isOpen;
});

document.querySelector("#mobile-nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    const button = document.querySelector("#menu-toggle");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open navigation");
    document.querySelector("#mobile-nav").hidden = true;
  }
});

document.querySelector("#year").textContent = String(new Date().getFullYear());

try {
  const response = await fetch("./content.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`Content request failed (${response.status})`);
  const content = await response.json();
  setHero(content.hero);
  const projects = Array.isArray(content.projects) ? content.projects : [];
  renderFilters(projects);
  renderProjects(projects);
} catch (error) {
  console.error("Unable to load the film portfolio content.", error);
  grid.innerHTML = '<p class="loading-note">The filmography is temporarily unavailable. Please try again shortly.</p>';
  count.textContent = "";
}
