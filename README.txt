ALAYSA LUXE — website
=====================

Open index.html in any modern browser (double-click works). For the best result,
serve the folder from a web host or a local server, e.g.:
    python -m http.server 8000      then visit http://localhost:8000

PAGES
  index.html     Home: scroll-animated Japanese scene (Mount Fuji, sakura, torii),
                 brand story, 3-step ritual (horizontal scroll), sakura soap feature,
                 full collection, gift section
  shop.html      All products with filters (Face / Soap / Sets & gifts)
  product.html   Product detail (product.html?id=brightening-serum etc.)
  checkout.html  Order form + summary (demo: no real payment is taken)

EDIT PRODUCTS & PRICES
  js/products.js  names, prices (INR), descriptions, images. Every page reads from it.

FILES
  css/style.css   all styling (colours and fonts are at the top as variables)
  js/layout.js    header, footer, bag drawer, cart (saved in the browser), falling petals
  js/home.js      scroll animations (GSAP + ScrollTrigger, loaded from cdnjs)
  js/shop.js      product cards, shop, product and checkout pages
  assets/img      product photos cropped from the brand imagery
  assets/favicon.svg  AL monogram

FONTS (Google Fonts)
  Cormorant Garamond (logo wordmark, headings), Jost (packaging-style labels),
  La Belle Aurore (handwritten lines), Shippori Mincho (Japanese text)

GOING LIVE
  - Connect checkout.html to a payment provider (Razorpay, Shopify, Stripe...).
  - Replace hello@alaysaluxe.com in js/layout.js with your real email.
  - Internet is needed for fonts and the animation library.
