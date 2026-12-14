ALAYSA LUXE — website
=====================

Open index.html in any modern browser (double-click works). For the best result,
serve the folder from a web host or a local server, e.g.:
    python -m http.server 8000      then visit http://localhost:8000

PAGES
  index.html     Home: scroll-scrubbed brand film (first 7 s of the face-wash video,
                 168 WebP frames on a canvas) with a misty wordmark, chapter captions
                 and a "Step into it" call to action; then brand story, 3-step ritual (horizontal scroll), sakura soap feature,
                 full collection, gift section
  shop.html      All products with filters (Face / Soap / Sets & gifts)
  product.html   Product detail (product.html?id=brightening-serum etc.)
  checkout.html  Order form + summary (demo: no real payment is taken)

EDIT PRODUCTS & PRICES
  js/products.js  names, prices (INR), descriptions, images. Every page reads from it.

FILES
  css/style.css   all styling (colours and fonts are at the top as variables)
  js/layout.js    header, footer, bag drawer, cart (saved in the browser), falling petals
  js/reel.js      hero film: frame preloading, canvas drawing, mist, captions, HUD,
                  smooth scrolling (Lenis)
  js/home.js      other scroll animations (GSAP + ScrollTrigger)
  js/vendor       GSAP, ScrollTrigger and Lenis, served locally
  assets/frames   hero film frames: lg = 1600x900 (desktop), sm = 1024x576 (small or
                  slow screens), pt = 608x1080 (portrait phones: the centre of the film
                  at native size). Chapter timings are in CH / frameAt in js/reel.js.
  js/shop.js      product cards, shop, product and checkout pages
  assets/img      product photos cropped from the brand imagery
  assets/favicon.svg  AL monogram

FONTS (Google Fonts)
  Cormorant Garamond (logo wordmark, headings), Jost (packaging-style labels),
  La Belle Aurore (handwritten lines), Shippori Mincho (Japanese text)

GOING LIVE
  - Connect checkout.html to a payment provider (Razorpay, Shopify, Stripe...).
  - Replace hello@alaysaluxe.com in js/layout.js with your real email.
  - Internet is needed for the Google Fonts; scripts are self-hosted.
  - Hosting: every push to main deploys to GitHub Pages
    (.github/workflows/jekyll-gh-pages.yml).
