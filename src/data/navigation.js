export const NAV_ITEMS = [
  {
    label: "Offers",
    to: "/shop",
    columns: [
      {
        title: "Offers",
        links: [
          { label: "Bestsellers", to: "/shop#bestsellers" },
          { label: "Trending", to: "/shop#trending" },
          { label: "New products", to: "/shop#new" },
          { label: "All products", to: "/shop" }
        ]
      },
      {
        title: "Shop by goal",
        links: [
          { label: "Build Muscle", to: "/goal-build-muscle" },
          { label: "Lose Weight", to: "/goal-lose-weight" },
          { label: "Gain Weight", to: "/goal-gain-weight" },
          { label: "Train Harder", to: "/goal-train-harder" },
          { label: "Optimise Your Health", to: "/goal-daily-health" },
          { label: "Women's Health", to: "/goal-womens-supplements" }
        ]
      },
      {
        title: "Shop by format",
        links: [
          { label: "Powders", to: "/powders" },
          { label: "Tablets", to: "/tablets" },
          { label: "Capsules & Softgels", to: "/capsules" }
        ]
      }
    ],
    featuredIds: ["whey-protein-blend", "creatine-monohydrate", "ashwagandha"]
  },
  {
    label: "Protein",
    to: "/protein",
    columns: [
      {
        title: "Protein",
        links: [
          { label: "All protein", to: "/protein" },
          { label: "Whey Protein", to: "/whey-protein" },
          { label: "Plant Protein", to: "/plant-protein-powder" },
          { label: "Mass Gainers", to: "/mass-gainers" },
          { label: "Protein Drinks", to: "/protein-drinks" }
        ]
      },
      {
        title: "Whey range",
        links: [
          { label: "Whey Protein Blend", to: "/whey-protein-blend" },
          { label: "Whey Concentrate", to: "/whey-protein-concentrate" },
          { label: "Whey Isolate", to: "/whey-isolate-refuel" }
        ]
      }
    ],
    featuredIds: ["whey-isolate-refuel", "plant-protein", "coffee-protein"]
  },
  {
    label: "Sports Nutrition",
    to: "/sports-nutrition",
    columns: [
      {
        title: "Sports nutrition",
        links: [
          { label: "All sports nutrition", to: "/sports-nutrition" },
          { label: "Creatine", to: "/creatine" },
          { label: "Pre-Workout", to: "/pre-workout-supplements" },
          { label: "Amino Acids", to: "/bcaa-eaa" },
          { label: "Fat Burners", to: "/fat-burner" }
        ]
      },
      {
        title: "Amino acids",
        links: [
          { label: "BCAA 2:1:1", to: "/bcaa" },
          { label: "EAA", to: "/eaa" }
        ]
      }
    ],
    featuredIds: ["pre-workout", "creatine-monohydrate", "eaa"]
  },
  { label: "Creatine", to: "/creatine" },
  {
    label: "Vitamins & Minerals",
    to: "/vitamins-minerals",
    columns: [
      {
        title: "Vitamins & minerals",
        links: [
          { label: "All vitamins & minerals", to: "/vitamins-minerals" },
          { label: "Multivitamins", to: "/multivitamin" },
          { label: "Vitamin C & Immunity", to: "/vitamin-c" },
          { label: "Vitamin D", to: "/vitamin-d3" },
          { label: "Vitamin B", to: "/vitamin-b" },
          { label: "Calcium & Magnesium", to: "/minerals" }
        ]
      },
      {
        title: "Formats",
        links: [
          { label: "Tablets", to: "/tablets" },
          { label: "Capsules & softgels", to: "/capsules" }
        ]
      }
    ],
    featuredIds: ["apex-multivitamin", "calcium-magnesium-zinc-d3", "vitamin-d3-k2"]
  },
  {
    label: "Health & Wellness",
    to: "/health-wellness",
    columns: [
      {
        title: "Health & wellness",
        links: [
          { label: "All health & wellness", to: "/health-wellness" },
          { label: "Omega 3 & Fish Oil", to: "/omega-3" },
          { label: "Joint Support", to: "/joint-health" },
          { label: "Digestive Health", to: "/digestive-health" },
          { label: "Ashwagandha & Herbals", to: "/herbal-supplements" }
        ]
      }
    ],
    featuredIds: ["omega-3-fish-oil", "joint-support", "probiotic"]
  },
  {
    label: "Nutraceuticals",
    to: "/nutraceuticals",
    columns: [
      {
        title: "Nutraceuticals",
        links: [
          { label: "All nutraceuticals", to: "/nutraceuticals" },
          { label: "Weight Management", to: "/weight-management" },
          { label: "Metabolic Health", to: "/metabolic-health" },
          { label: "Blood Sugar Support", to: "/blood-sugar-support" }
        ]
      }
    ],
    featuredIds: ["glucose-support", "garcinia-green-tea", "liver-support"]
  },
  {
    label: "Women's Health",
    to: "/womens-health",
    columns: [
      {
        title: "Women's health",
        links: [
          { label: "All women's health", to: "/womens-health" },
          { label: "PCOS Support", to: "/pcos-supplement" },
          { label: "Hair, Skin & Nails", to: "/hair-skin-nails" },
          { label: "Vitamin E", to: "/vitamin-e-supplements" }
        ]
      }
    ],
    featuredIds: ["pcos-support", "biotin", "iron-folic-acid"]
  },
  { label: "Foods", to: "/high-protein-foods" },
  { label: "Blog", to: "/blog" }
];

export const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "Protein", to: "/protein" },
      { label: "Sports Nutrition", to: "/sports-nutrition" },
      { label: "Vitamins & Minerals", to: "/vitamins-minerals" },
      { label: "Health & Wellness", to: "/health-wellness" },
      { label: "Nutraceuticals", to: "/nutraceuticals" },
      { label: "Women's Health", to: "/womens-health" },
      { label: "Foods", to: "/high-protein-foods" },
      { label: "All products", to: "/shop" }
    ]
  },
  {
    title: "Shop by goal",
    links: [
      { label: "Build Muscle", to: "/goal-build-muscle" },
      { label: "Lose Weight", to: "/goal-lose-weight" },
      { label: "Gain Weight", to: "/goal-gain-weight" },
      { label: "Train Harder", to: "/goal-train-harder" },
      { label: "Optimise Your Health", to: "/goal-daily-health" },
      { label: "Women's Health", to: "/goal-womens-supplements" }
    ]
  },
  {
    title: "Help",
    links: [
      { label: "Contact us", to: "/contact" },
      { label: "Help & FAQs", to: "/faq" },
      { label: "Delivery information", to: "/delivery-information" },
      { label: "Returns & refunds", to: "/returns-refunds" },
      { label: "Track your order", to: "/track-order" },
      { label: "Check authenticity", to: "/authenticity" }
    ]
  },
  {
    title: "RAG",
    links: [
      { label: "About us", to: "/about" },
      { label: "Our quality", to: "/our-quality" },
      { label: "Blog", to: "/blog" },
      { label: "Bulk & gym orders", to: "/contact#bulk" }
    ]
  }
];
