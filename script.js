const NAV_ITEMS = [
  { href: "index.html", label: "Home" },
  { href: "publications.html", label: "Research" },
  { href: "teaching.html", label: "Reading" },
  { href: "gaming.html", label: "Gaming" },
  { href: "gallery.html", label: "Gallery" },
  { href: "contact.html", label: "Contact" }
];

function currentPage() {
  return window.location.pathname.split("/").pop() || "index.html";
}

function renderHeader() {
  const page = currentPage();
  const links = NAV_ITEMS.map((item) => {
    const active = item.href === page ? ' class="active" aria-current="page"' : "";
    return `<a href="${item.href}"${active}>${item.label}</a>`;
  }).join("");

  return `<div class="sidebar-top">
    <button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="nav-links"><span class="sr-only">Menu</span></button>
  </div>
  <nav class="nav-links" id="nav-links" aria-label="Main navigation">${links}</nav>`;
}

function initNavigation() {
  const button = document.getElementById("navToggle");
  const nav = document.getElementById("nav-links");
  if (!button || !nav) return;

  function setOpen(isOpen) {
    nav.classList.toggle("open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
  }
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  });
}

function renderPublications(publications, container) {
  const sorted = publications.slice().sort((a, b) => b.year - a.year);
  const years = [...new Set(sorted.map((item) => item.year))];
  container.replaceChildren();

  years.forEach((year) => {
    const section = document.createElement("section");
    section.className = "archive-year";
    const heading = document.createElement("h2");
    heading.className = "archive-year-heading";
    heading.innerHTML = `${year}<span>COLLECTION</span>`;
    const list = document.createElement("div");
    list.className = "archive-papers";

    sorted.filter((item) => item.year === year).forEach((item) => {
      const article = document.createElement("a");
      article.className = "paper-artifact";
      article.href = item.doi;
      article.target = "_blank";
      article.rel = "noopener noreferrer";
      article.innerHTML = `<h3>${item.title}</h3>
        <p>${item.authors}</p>
        <p class="paper-journal">${item.journal}</p>`;
      list.appendChild(article);
    });

    section.append(heading, list);
    container.appendChild(section);
  });
}

function loadPublications() {
  const container = document.getElementById("publications");
  if (!container) return;
  fetch("publications.json")
    .then((response) => {
      if (!response.ok) throw new Error("Could not load publications.json");
      return response.json();
    })
    .then((data) => renderPublications(data.publications || [], container))
    .catch(() => { container.innerHTML = '<p class="publication-error">The archive could not be opened just now.</p>'; });
}

function initGallery() {
  const grid = document.querySelector(".gallery-grid");
  if (!grid) return;

  grid.querySelectorAll(".guess-year").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".gallery-item");
      const display = item.querySelector(".gallery-year");
      const label = button.querySelector(".guess-year-text");
      const reveal = button.getAttribute("aria-expanded") !== "true";
      display.textContent = reveal ? item.dataset.year : "";
      label.textContent = reveal ? "Hide the year" : "Guess the year";
      button.setAttribute("aria-expanded", String(reveal));
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const closeButton = document.querySelector(".lightbox-close");
  if (!lightbox || !lightboxImage || !closeButton) return;

  let previouslyFocused;
  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.classList.remove("lightbox-open");
    previouslyFocused?.focus();
  }

  grid.querySelectorAll(".gallery-item img").forEach((image) => {
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");
    image.setAttribute("aria-label", `Open image: ${image.alt}`);
    image.addEventListener("click", () => {
      previouslyFocused = document.activeElement;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightbox.hidden = false;
      lightbox.classList.add("active");
      document.body.classList.add("lightbox-open");
      closeButton.focus();
    });
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        image.click();
      }
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("transitionend", (event) => {
    if (event.target === lightbox && event.propertyName === "opacity" && !lightbox.classList.contains("active")) {
      lightbox.hidden = true;
      lightboxImage.removeAttribute("src");
    }
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
    if (event.key === "Tab" && !lightbox.hidden) {
      event.preventDefault();
      closeButton.focus();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");
  if (header) header.innerHTML = renderHeader();
  initNavigation();
  loadPublications();
  initGallery();
});
