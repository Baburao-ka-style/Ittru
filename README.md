# Itrru · Nashik — concept website

A concept website for **Itrru**, the café & kitchen at Bodhale Building, Mahatma Nagar, Nashik.
*"Where you come to be pampered."*

## What's inside

| Section | What happens |
| --- | --- |
| **Intro** | A pair of honey-wood doors (modelled on Itrru's real entrance) swing open in CSS 3D under the brass इत्रु sign, and the camera walks you in. |
| **Hero** | An arched window into the lounge that grows to full screen as you scroll. The script wordmark draws itself behind it. |
| **Story** | The manifesto lights up word by word as you read. Live counters: Google rating, hours, average cost for two. |
| **Spaces** | Pinned horizontal scroll through ten spaces, from the Threshold and Folding Doors to the Salon, Bar, Courtyard and Garden Tables, with parallax inside each photo. |
| **The coffee bar** | A procedurally modelled **Three.js** cup (speckled ceramic, green saucer, brass spoon, shader steam, orbiting beans). Pick a drink and it drains and refills with that brew: latte art, matcha, saffron chai, iced Vietnamese… Drag to rotate. |
| **Signature plates** | Stacking sticky cards with 3D tilt on hover. |
| **Menu** | Full menu transcribed from Itrru's own menu: Kitchen / Bar & Brews toggle, section tabs, Veg-only filter, photo previews that follow the cursor. |
| **Gallery wall** | A salon-hung wall of wood, brass and green frames, each at its own depth in real 3D space; moves with the mouse. Click for a lightbox. |
| **Reviews** | 4.5★ from 86 Google reviews, plus what guests mention most. |
| **Visit** | Address, hours, map, amenities, and a ticket-style table-request card that ends in a call to the café. |

Also included: smooth scrolling (Lenis), a custom brass cursor, magnetic buttons, film grain, and a live **Open now / Closed** badge computed in IST (11 am – 11:30 pm). It honours `prefers-reduced-motion` and works on mobile.

## Stack

- [Vite](https://vitejs.dev) with vanilla JS (no framework)
- [GSAP](https://gsap.com) with ScrollTrigger and SplitText
- [Lenis](https://lenis.darkroom.engineering) smooth scroll
- [Three.js](https://threejs.org), lazy-loaded only for the coffee section
- Fonts: Fraunces, Manrope, Sacramento, Rozha One (Google Fonts)

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173  (add ?skip to bypass the door intro)
npm run build      # production build → dist/
npm run preview
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Vercel detects Vite automatically: build command `npm run build`, output `dist`. Click **Deploy**.

Or from the terminal: `npx vercel` (and `npx vercel --prod` for production).

## Notes

- Photography comes from Itrru's public Zomato listing and is used here only to pitch this concept to Itrru. The images are resized to WebP in `public/images/`.
- Menu items and prices were transcribed from Itrru's published menu (Nov 2026) and may change.
- The review section summarises public Google review themes. It contains no invented quotes.
- Reservations are handled by phone (+91 77588 04955), as Itrru does today. The ticket only composes the request.
