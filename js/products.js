/* Alaysa Luxe — product catalogue.
   Edit names, prices (in INR), copy and images here; every page reads from this list. */
window.AL_PRODUCTS = [
  {
    id: "japanese-brightening-soap",
    name: "Japanese Brightening Soap",
    kana: "桜の輝き",
    category: "body",
    size: "100 g",
    price: 399,
    claims: ["White Radiance", "Clear Skin", "Gentle Care"],
    note: "With Japanese sakura extract & natural brightening herbs",
    script: "Sakura glow, every day",
    desc: "A dense, creamy bar made with Japanese sakura extract and natural brightening herbs. It lathers softly, rinses clean and leaves face and body feeling calm, clear and quietly luminous.",
    use: "Work into a lather between wet palms, massage over damp skin for thirty seconds and rinse. Let the bar dry on a draining dish between uses.",
    images: ["assets/img/soap.jpg", "assets/img/soap-bar.jpg", "assets/img/soap-box.jpg"]
  },
  {
    id: "moroccan-nila-face-wash",
    name: "Moroccan Nila Face Wash",
    category: "face",
    size: "100 ml",
    price: 649,
    step: "Cleanse",
    claims: ["Cleanse", "Refresh", "Brighten"],
    note: "With natural ingredients for healthy glowing skin",
    script: "Your glow journey starts here",
    desc: "A gentle gel cleanser with Moroccan nila. It lifts away sunscreen, oil and the day's dust without the tight, stripped feeling, so skin is fresh and ready for serum.",
    use: "Morning and night, massage a pea-sized amount onto damp skin. Rinse with lukewarm water and pat dry.",
    images: ["assets/img/facewash.jpg", "assets/img/box-facewash.jpg", "assets/img/gift-facewash.jpg"]
  },
  {
    id: "brightening-serum",
    name: "Brightening Serum",
    category: "face",
    size: "30 ml",
    price: 899,
    step: "Treat",
    claims: ["Even Tone", "Glow", "Repair"],
    note: "With niacinamide & natural extracts",
    script: "Healthy skin is always in",
    desc: "A light, fast-absorbing serum with niacinamide and natural extracts. Used daily, it helps even out tone, soften the look of dark spots and bring back a healthy glow.",
    use: "After cleansing, press two to three drops into face and neck. Follow with Brightening Cream. Use sunscreen in the day.",
    images: ["assets/img/serum.jpg", "assets/img/box-serum.jpg", "assets/img/gift-serum.jpg"]
  },
  {
    id: "brightening-cream",
    name: "Brightening Cream",
    category: "face",
    size: "15 g",
    price: 749,
    step: "Nourish",
    claims: ["Acne", "Dark Spots", "Brightening"],
    note: "With natural ingredients",
    script: "Small steps, big glow",
    desc: "A soft, non-greasy cream that seals in your serum. Made with natural ingredients to care for acne-prone skin, fade the look of dark spots and keep skin bright and comfortable.",
    use: "Warm a small amount between fingertips and smooth over face and neck as the last step, morning and night.",
    images: ["assets/img/cream.jpg", "assets/img/box-cream.jpg", "assets/img/gift-cream.jpg"]
  },
  {
    id: "glow-ritual-set",
    name: "The Glow Ritual Set",
    category: "sets",
    size: "Face wash, serum & cream",
    price: 2099,
    compareAt: 2297,
    claims: ["Cleanse", "Treat", "Nourish"],
    note: "The complete three-step routine",
    script: "Healthy skin, happy you",
    desc: "The full Alaysa Luxe routine in one order: Moroccan Nila Face Wash, Brightening Serum and Brightening Cream, each in its gold-leaf carton.",
    use: "Cleanse, then treat, then nourish. Morning and night.",
    images: ["assets/img/collection-b.jpg", "assets/img/box-facewash.jpg", "assets/img/box-serum.jpg", "assets/img/box-cream.jpg"]
  },
  {
    id: "keepsake-gift-collection",
    name: "The Keepsake Gift Collection",
    category: "sets",
    size: "Face wash, serum & cream in gift boxes",
    price: 2499,
    compareAt: 2697,
    claims: ["Gift Boxed", "Handwritten Card", "Ribbon Pull"],
    note: "Each piece in a magnetic presentation box",
    script: "Thank you for being a part of our journey",
    desc: "The three-step routine presented in our hinged keepsake boxes, lined in gold and finished with a thank-you card. Made for giving, or for keeping.",
    use: "Cleanse, then treat, then nourish. Morning and night.",
    images: ["assets/img/collection-a.jpg", "assets/img/gift-facewash.jpg", "assets/img/gift-serum.jpg", "assets/img/gift-cream.jpg"]
  }
];

window.AL_CATEGORIES = { all: "Everything", face: "Face", body: "Soap", sets: "Sets & gifts" };
