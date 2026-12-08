function initGallery() {
  const grid = document.querySelector(".gallery-grid");
  if (!grid) return;
  const items = [...grid.querySelectorAll(".gallery-item")];
  const canAnimateShuffle = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    && typeof Element.prototype.animate === "function";
  if (canAnimateShuffle) {
    const startRects = new Map(items.map((item) => [item, item.getBoundingClientRect()]));
    for (let index = items.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
    }
    const reordered = document.createDocumentFragment();
    items.forEach((item) => reordered.appendChild(item));
    grid.appendChild(reordered);
    items.forEach((item) => {
      const start = startRects.get(item);
      const end = item.getBoundingClientRect();
      const x = start.left - end.left;
      const y = start.top - end.top;
      if (Math.abs(x) + Math.abs(y) > 2) {
        item.animate(
          [{ transform: `translate(${x}px, ${y}px)` }, { transform: "translate(0, 0)" }],
          { duration: 1100, easing: "cubic-bezier(.22,.68,.28,1)", fill: "both" }
        );
      }
    });
  }
  const images = items.map((item) => item.querySelector("img"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxStory = document.getElementById("lightbox-story");
  const lightboxDescription = document.getElementById("lightbox-description");
  const closeButton = document.querySelector(".lightbox-close");
  const previousButton = document.querySelector(".lightbox-prev");
  const nextButton = document.querySelector(".lightbox-next");
  const yearButton = document.querySelector(".lightbox-guess-year");
  const detailsToggle = document.querySelector(".lightbox-details-toggle");
  const yearReveal = document.querySelector(".lightbox-year-reveal");
  const yearOutput = document.querySelector(".lightbox-year-reveal .gallery-year");
  if (!lightbox || !lightboxImage || !lightboxTitle || !lightboxStory || !lightboxDescription || !closeButton || !previousButton || !nextButton || !yearButton || !detailsToggle || !yearReveal || !yearOutput) return;

  let activeIndex = 0;
  let previouslyFocused;

  function renderImage(index) {
    activeIndex = (index + items.length) % items.length;
    const item = items[activeIndex];
    const image = images[activeIndex];
    const caption = item.querySelector(".gallery-caption");
    lightboxImage.src = image.dataset.full || image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = caption.querySelector("h2")?.textContent.trim() || image.alt;
    const description = caption.querySelector("p");
    lightboxDescription.replaceChildren(...[...(description?.childNodes || [])].map((node) => node.cloneNode(true)));
    lightboxStory.classList.remove("is-collapsed");
    lightboxStory.setAttribute("aria-hidden", "false");
    detailsToggle.setAttribute("aria-expanded", "true");
    detailsToggle.querySelector(".details-toggle-label").textContent = "Hide story";
    yearButton.setAttribute("aria-expanded", "false");
    yearButton.querySelector(".guess-year-text").textContent = "Guess the year";
    yearOutput.textContent = "";
    yearReveal.classList.remove("is-visible");
    yearReveal.setAttribute("aria-hidden", "true");
  }

  function openImage(index) {
    previouslyFocused = document.activeElement;
    renderImage(index);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    requestAnimationFrame(() => lightbox.classList.add("active"));
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.classList.remove("lightbox-open");
    previouslyFocused?.focus();
  }

  images.forEach((image, index) => {
    const item = items[index];
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");
    item.setAttribute("aria-haspopup", "dialog");
    item.setAttribute("aria-label", `Open image: ${item.querySelector("h2")?.textContent.trim() || image.alt}`);
    item.addEventListener("click", (event) => {
      if (event.target.closest("button,a")) return;
      openImage(index);
    });
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openImage(index);
      }
    });
  });

  previousButton.addEventListener("click", () => renderImage(activeIndex - 1));
  nextButton.addEventListener("click", () => renderImage(activeIndex + 1));
  detailsToggle.addEventListener("click", () => {
    const expanded = detailsToggle.getAttribute("aria-expanded") === "true";
    lightboxStory.classList.toggle("is-collapsed", expanded);
    lightboxStory.setAttribute("aria-hidden", String(expanded));
    detailsToggle.setAttribute("aria-expanded", String(!expanded));
    detailsToggle.querySelector(".details-toggle-label").textContent = expanded ? "Show story" : "Hide story";
  });
  yearButton.addEventListener("click", () => {
    const reveal = yearButton.getAttribute("aria-expanded") !== "true";
    yearOutput.textContent = reveal ? items[activeIndex].dataset.year : "";
    yearButton.querySelector(".guess-year-text").textContent = reveal ? "Hide the year" : "Guess the year";
    yearButton.setAttribute("aria-expanded", String(reveal));
    yearReveal.classList.toggle("is-visible", reveal);
    yearReveal.setAttribute("aria-hidden", String(!reveal));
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
  const imagePane = lightbox.querySelector(".lightbox-image-pane");
  let pointerStart = null;
  imagePane.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") pointerStart = { x: event.clientX, y: event.clientY };
  });
  imagePane.addEventListener("pointerup", (event) => {
    if (!pointerStart) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    renderImage(activeIndex + (deltaX < 0 ? 1 : -1));
  });
  imagePane.addEventListener("pointercancel", () => { pointerStart = null; });
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderImage(activeIndex - 1);
    if (event.key === "ArrowRight") renderImage(activeIndex + 1);
    if (event.key === "Tab") {
      const focusable = [closeButton, previousButton, nextButton, detailsToggle, yearButton];
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initGallery();
});
