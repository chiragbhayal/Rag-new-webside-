export const GOALS = {
  muscle: {
    name: "Build Muscle",
    slug: "build-muscle",
    intro: "Protein, creatine and amino acids to help you build lean muscle and recover between sessions."
  },
  lean: {
    name: "Lose Weight",
    slug: "lose-weight",
    intro: "High-protein, low-sugar products to support fat loss alongside a calorie-controlled diet and regular exercise."
  },
  mass: {
    name: "Gain Weight",
    slug: "gain-weight",
    intro: "Calorie-dense mass gainers and foods for hard gainers who struggle to eat enough."
  },
  energy: {
    name: "Train Harder",
    slug: "train-harder",
    intro: "Pre-workout, creatine and amino acids for more energy, focus and output in every session."
  },
  health: {
    name: "Optimise Your Health",
    slug: "daily-health",
    intro: "Daily vitamins, minerals and omega 3 to fill the gaps in a busy life."
  },
  women: {
    name: "Women's Health",
    slug: "womens-supplements",
    intro: "Nutrition designed around women's needs — hormonal balance, hair, skin and nails."
  }
};

export const FORMATS = {
  powders: {
    name: "Powders",
    match: ["Powder"],
    intro: "Protein, creatine, pre-workout and amino acid powders that mix in seconds."
  },
  tablets: {
    name: "Tablets",
    match: ["Tablets"],
    intro: "Vitamins, minerals and nutraceuticals in easy, compact tablets."
  },
  capsules: {
    name: "Capsules & Softgels",
    match: ["Capsules", "Softgels"],
    intro: "Vegetarian capsules and softgels for herbals, probiotics, omega 3 and targeted nutrition."
  }
};

export const STACKS = [
  {
    name: "Muscle Starter Stack",
    desc: "Build lean muscle and strength.",
    ids: ["whey-protein-blend", "creatine-monohydrate"]
  },
  {
    name: "Lean & Shred Stack",
    desc: "High protein, low sugar, fat-loss support.",
    ids: ["whey-isolate-refuel", "ignite-fat-burner", "l-carnitine-capsules"]
  },
  {
    name: "Daily Health Stack",
    desc: "Cover the basics, every day.",
    ids: ["apex-multivitamin", "omega-3-fish-oil", "vitamin-d3-k2"]
  }
];

export const SEALS = [
  ["FSSAI", "FOOD SAFETY · INDIA · ", "REGISTERED"],
  ["GST", "GOVERNMENT OF INDIA · ", "REGISTERED"],
  ["MSME", "UDYAM REGISTERED · ", "REGISTERED"],
  ["INDIA", "PROUDLY MADE IN INDIA · ", "MADE IN"],
  ["100%", "AUTHENTIC PRODUCTS · ", "GENUINE"],
  ["SEALED", "TAMPER-PROOF PACKS · ", "BATCH CODED"],
  ["SECURE", "RAZORPAY PAYMENTS · ", "CHECKOUT"],
  ["COD", "CASH ON DELIVERY · ", "AVAILABLE"]
];

export const TAG_LABELS = {
  best: ["Bestseller", "b"],
  trend: ["Trending", "t"],
  new: ["New", "n"]
};

export const HOME_POSTS = [
  {
    slug: "how-much-protein-per-day",
    title: "How Much Protein Do You Need Per Day? A Simple Guide for Indians",
    desc: "How much protein you need per day for muscle gain, fat loss and health — with easy Indian food examples and when a protein shake helps.",
    kind: "Nutrition",
    leadId: "whey-protein-blend",
    img: "/assets/img/blog/how-much-protein-per-day.jpg"
  },
  {
    slug: "whey-concentrate-vs-isolate",
    title: "Whey Concentrate vs Whey Isolate: Which Is Right for You?",
    desc: "Whey concentrate vs whey isolate explained — protein content, lactose, price and which one to choose for muscle gain or fat loss.",
    kind: "Protein",
    leadId: "whey-protein-concentrate",
    img: "/assets/img/blog/whey-concentrate-vs-isolate.jpg"
  },
  {
    slug: "creatine-guide",
    title: "Creatine Monohydrate: Benefits, Dosage and Myths",
    desc: "Everything you need to know about creatine monohydrate — what it does, how much to take, when to take it and common myths.",
    kind: "Performance",
    leadId: "creatine-monohydrate",
    img: "/assets/img/blog/creatine-guide.jpg"
  }
];

export const HOME_SEO = [
  [
    "Buy protein powder online",
    "RAG makes whey protein blend, whey concentrate, whey isolate, plant protein and mass gainers in flavours made for Indian taste, like Mawa Kulfi, Mango and Masala Chai, plus classic Chocolate and Coffee. Every pack comes from FSSAI-licensed manufacturers and is sealed and batch-coded."
  ],
  [
    "Creatine, pre-workout and amino acids",
    "Train harder with ATP Creatine Monohydrate (micronised, raw material from Europe), a clinically dosed pre-workout, BCAA 2:1:1 and EAA, and the Ignite fat burner for your cutting phase."
  ],
  [
    "Vitamin and mineral tablets",
    "Fill the gaps with Apex Multivitamin, Vitamin D3 + K2, Vitamin B12, Vitamin C + Zinc, Calcium Magnesium Zinc + D3, Iron + Folic Acid and Magnesium tablets."
  ],
  [
    "Wellness capsules and nutraceuticals",
    "Omega 3 softgels, joint support, digestive enzymes, probiotics and Ashwagandha KSM-66, plus nutraceuticals for weight management, metabolic health, liver support and healthy blood sugar levels."
  ],
  [
    "Delivered across India and worldwide",
    "Order online with UPI, cards, net banking or cash on delivery. Free delivery in India on orders above ₹999, and international shipping to selected countries."
  ]
];
