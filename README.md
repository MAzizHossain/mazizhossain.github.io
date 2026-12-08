# Mohammed Aziz Hossain

A small static personal website about research, reading, games, photography, and whatever else catches my attention.

## Pages

- `index.html` — personal homepage and current research note
- `publications.html` — publication archive rendered from `publications.json`, with year filters
- `teaching.html` — reading list
- `gaming.html` — personal game collection
- `gallery.html` — photo collection with year reveals and an accessible lightbox
- `contact.html` — email and social links

## Structure

- `styles/tokens.css` and `styles/shared.css` define the visual system and shared navigation.
- Each page loads its own stylesheet from `styles/`.
- `script.js` renders shared navigation, loads publications, and handles gallery interactions.
- `images/home/night-study.jpg` is the optimized, UI-free homepage room background.
- `images/gaming/anno-1800.jpg` is the optimized Anno 1800 feature image.

Serve the directory over HTTP when previewing locally so the publication JSON can load. The site has no build step or framework dependency.
