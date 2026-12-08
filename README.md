# Arctic Air Care - AC Services Website (Static)

A modern, responsive, single-page portfolio/business website for an AC service provider in Islamabad & Rawalpindi. Built with plain **HTML, CSS, and JavaScript** (no backend required).

## Theme
- **Midnight Cyan** (dark, premium, modern)
- Accent: Cyan `#22D3EE`

## Project Structure

```
coolcare-ac/
├── index.html      # Main single-page website
├── styles.css      # All styles (responsive + theme)
├── script.js       # Interactions (menu, slider, FAQ, form-to-WhatsApp, etc.)
├── assets/
│   └── favicon.svg # Site favicon
└── README.md       # This file
```

## How to Run
1. Unzip the project folder.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox).
   - For best results, you can also serve it locally (optional):
     - VS Code: use the "Live Server" extension
     - Python: `python3 -m http.server` (then open the shown local URL)

## Customize (Important)
Replace the dummy details with your real business info:

### In `index.html` (search and replace)
- **Brand name:** `Arctic Air Care` (replace with your business name)
- **Phone number:** `+92 300 1234567` and `0300 1234567`
- **WhatsApp link/number:** `https://wa.me/923001234567` and `923001234567`
- **Email:** `info@arcticaircare.pk`
- **Service area text:** Islamabad / Rawalpindi / nearby cities (edit as needed)
- **Social links:** Facebook/Instagram URLs (`https://www.facebook.com/`, etc.)

### In `script.js`
- Update the WhatsApp number used by the contact form:
  ```js
  const waNumber = '923001234567'; // <-- Replace with your WhatsApp number
  ```

### In `styles.css`
- Theme colors are defined at the top in `:root` (easy to tweak).

## Features
- Responsive layout (mobile + desktop)
- Sticky header with mobile hamburger menu
- Hero section with Call & WhatsApp CTAs
- Services, Why Choose Us, Process, Brands, Service Areas
- Testimonials slider (auto-play, buttons, dots, swipe)
- FAQ accordion
- Contact form that opens WhatsApp with a pre-filled message
- Floating WhatsApp & call buttons
- Back-to-top button, smooth scrolling, hover effects

## Notes
- Images are loaded from Unsplash (free stock). You can replace them with your own local images by putting files in `assets/` and updating the `src` paths in `index.html`.
- This is a static site (no database). The contact form does not send emails; it opens WhatsApp with the message.
# Arctic-Air-Care
