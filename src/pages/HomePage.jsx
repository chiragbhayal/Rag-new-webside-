import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { GOALS, FORMATS, HOME_POSTS, HOME_SEO } from "../data/siteData";
import { Icon } from "../components/Icons";
import { ProductRail } from "../components/ProductRail";
import listingsData from "../data/listings.json";
import {
  UspCards,
  Newsletter,
  SeoBlock,
  StacksSection,
  PostCard
} from "../components/SharedSections";

const CHIPS = [
  ["Whey Protein", "/whey-protein"],
  ["Creatine", "/creatine"],
  ["Pre-Workout", "/pre-workout-supplements"],
  ["Mass Gainer", "/mass-gainers"],
  ["Multivitamin", "/multivitamin"],
  ["Omega 3", "/omega-3"],
  ["Joint Support", "/joint-health"],
  ["Probiotics", "/digestive-health"],
  ["Ashwagandha", "/herbal-supplements"],
  ["Blood Sugar Support", "/blood-sugar-support"],
  ["Tablets", "/tablets"],
  ["Capsules", "/capsules"],
  ["Peanut Butter", "/peanut-butter"]
];

const GOAL_META = {
  muscle: { imgs: ["whey-protein-blend", "whey-protein-concentrate", "creatine-monohydrate"], tag: "Strength", sub: "Protein, creatine & aminos", match: (p) => p.cat === "Protein" },
  lean: { imgs: ["garcinia-green-tea", "ignite-fat-burner", "whey-isolate-refuel", "glucose-support"], tag: "Weight Loss", sub: "Lean protein & fat support", match: (p) => /fat|burn|weight|isolate/i.test(`${p.name} ${p.sub}`) },
  mass: { imgs: ["mass-gainer", "high-protein-peanut-butter"], tag: "Bulking", sub: "Calorie-dense gainers & food", match: (p) => /mass|gain/i.test(`${p.name} ${p.sub}`) },
  energy: { imgs: ["pre-workout", "creatine-monohydrate", "eaa", "bcaa"], tag: "Performance", sub: "Pre-workout, energy & focus", match: (p) => p.cat === "Sports Nutrition" },
  health: { imgs: ["apex-multivitamin", "omega-3-fish-oil", "vitamin-d3-k2"], tag: "Wellness", sub: "Vitamins, minerals & omega 3", match: (p) => p.cat === "Vitamins & Minerals" },
  women: { imgs: ["biotin", "pcos-support", "iron-folic-acid"], tag: "For Her", sub: "PCOS, biotin, iron & skin", match: (p) => p.cat === "Women's Health" }
};

const FORMAT_IMG = {
  powders: ["whey-protein-blend", "whey-protein-concentrate", "creatine-monohydrate"],
  tablets: ["apex-multivitamin", "calcium-magnesium-zinc-d3", "vitamin-d3-k2"],
  capsules: ["ashwagandha", "omega-3-fish-oil", "liver-support", "digestive-enzymes", "probiotic"]
};

function resolveLiveProduct(preferredSlugs, fallbackMatch, productsById, products) {
  for (const slug of preferredSlugs || []) {
    if (productsById[slug]?.img) return productsById[slug];
  }
  if (fallbackMatch) {
    const found = products.find((p) => p?.img && fallbackMatch(p));
    if (found) return found;
  }
  return products.find((p) => p?.img) || null;
}

export function HomePage() {
  const { products, productsById, catalogLoading, catalogSource } = useStore();

  const visibleChips = useMemo(() => {
    if (catalogLoading || catalogSource !== "live") return CHIPS;
    return CHIPS.filter(([, to]) => {
      const slug = String(to || "").replace(/^\/+/, "").toLowerCase();
      const l = listingsData[slug];
      if (!l) return true;
      const hasById = (l.productIds || []).some((id) => Boolean(productsById[id]));
      if (hasById) return true;
      const headingKey = String(l.heading || "").trim().toLowerCase();
      return products.some((p) => {
        const pCat = String(p.cat || "").trim().toLowerCase();
        const pSub = String(p.sub || "").trim().toLowerCase();
        return pCat === headingKey || pCat === slug || pSub === headingKey || pSub === slug;
      });
    });
  }, [products, productsById, catalogLoading, catalogSource]);

  const best = useMemo(() => products.filter((p) => (p.tags || []).includes("best")), [products]);
  const trend = useMemo(() => products.filter((p) => (p.tags || []).includes("trend")), [products]);
  const newest = useMemo(() => products.filter((p) => (p.tags || []).includes("new")), [products]);
  const caps = useMemo(() => {
    const hasExplicitCaps = products.some((p) => (p.tags || []).includes("caps"));
    if (hasExplicitCaps) {
      return products.filter((p) => (p.tags || []).includes("caps"));
    }
    return products.filter((p) => ["Tablets", "Capsules", "Softgels"].includes(p.form));
  }, [products]);

  return (
    <>
      <section className="wrap">
        <div className="hero2">
          <img
            className="bg"
            src="/assets/img/hero.webp"
            alt="Athlete training with RAG Strength & Nutrition"
            width="2000"
            height="1125"
            fetchPriority="high"
          />
          <div className="copy">
            <span className="eyebrow">RAG Strength &amp; Nutrition</span>
            <h1>
              Built for strength. <em>Made for results.</em>
            </h1>
            <p>
              Premium protein, sports nutrition, vitamins and nutraceuticals, made in India to
              FSSAI standards and shipped worldwide.
            </p>
            <div className="ctas">
              <Link className="btn gold" to="/shop">
                Shop all products
              </Link>
              <Link className="btn outline-light" to="/protein">
                Shop protein
              </Link>
            </div>
            <div className="stats">
              <div>
                <b>{products.length > 0 ? `${products.length}+` : "—"}</b>Products
              </div>
              <div>
                <b>FSSAI</b>Registered
              </div>
              <div>
                <b>India &amp; global</b>Shipping
              </div>
            </div>
          </div>
        </div>
        <nav className="hchips" aria-label="Popular categories">
          {visibleChips.map(([label, to]) => (
            <Link key={label} className="hchip" to={to}>
              {label}
            </Link>
          ))}
        </nav>
      </section>

      <ProductRail
        id="bestsellers"
        title="Bestsellers"
        linkLabel="Shop bestsellers"
        linkTo="/shop#bestsellers"
        products={best}
        autoScroll
        interval={2800}
      />

      <section className="sec wrap">
        <div className="pbanner pr">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/img/banner-whey-mobile.jpg" />
            <img
              src="/assets/img/banner-whey-v2.jpg"
              alt="Gomzi Supplements The Legacy of RAG Whey Protein Blend tub with chocolate cubes and scoop"
              width="1600"
              height="694"
              loading="lazy"
            />
          </picture>
          <div className="copy">
            <span className="eyebrow">Bestseller</span>
            <h2>The RAG whey range</h2>
            <p>
              Blend, concentrate or isolate. 22–27 g protein per scoop, 0 g added sugar, in Mawa
              Kulfi, Mango, Chocolate and more.
            </p>
            <Link className="btn" to="/whey-protein">
              Shop whey protein
            </Link>
          </div>
        </div>
      </section>

      <ProductRail
        id="trending"
        title="Trending"
        linkLabel="Shop trending"
        linkTo="/shop#trending"
        products={trend}
        autoScroll
        interval={3400}
      />

      <section className="sec wrap">
        <div className="sechead">
          <div>
            <h2>Shop by goal</h2>
            <p>Tell us what you are working towards. We have the right stack.</p>
          </div>
        </div>
        <div className="goals">
          {["muscle", "lean", "mass", "energy", "health", "women"].map((k) => {
            const g = GOALS[k];
            const meta = GOAL_META[k];
            const imgProd = resolveLiveProduct(meta.imgs, meta.match, productsById, products);
            return (
              <Link className="goalcard" key={k} to={`/goal-${g.slug}`}>
                <div className="gthumb">
                  {imgProd && (
                    <img
                      src={imgProd.img}
                      alt={`RAG products to ${g.name.toLowerCase()}`}
                      width="160"
                      height="160"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="gbody">
                  <span className="gtag">{meta.tag}</span>
                  <h3>{g.name}</h3>
                  <p>{meta.sub}</p>
                </div>
                <span className="garrow" aria-hidden="true">
                  <Icon name="right" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="sec wrap">
        <div className="pbanner pl">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/img/banner-sport-mobile.jpg" />
            <img
              src="/assets/img/banner-sport-v2.jpg"
              alt="Gomzi Supplement The Legacy of RAG ATP Creatine Monohydrate tub with scoop on pedestal"
              width="1600"
              height="695"
              loading="lazy"
            />
          </picture>
          <div className="copy">
            <span className="eyebrow">Sports nutrition</span>
            <h2>Train harder. Recover faster.</h2>
            <p>
              Micronised creatine, clinically dosed pre-workout and essential amino acids for
              serious sessions.
            </p>
            <Link className="btn" to="/sports-nutrition">
              Shop sports nutrition
            </Link>
          </div>
        </div>
      </section>

      <ProductRail
        id="daily"
        title="Tablets, capsules & softgels"
        linkLabel="Shop all"
        linkTo="/capsules"
        products={caps}
        autoScroll
        interval={3100}
      />

      <section className="sec wrap">
        <div className="pbanner pl ph">
          <picture>
            <source media="(max-width: 760px)" srcSet="/assets/img/banner-health-mobile.jpg" />
            <img
              src="/assets/img/banner-health-v2.jpg"
              alt="Gomzi Multi+ daily multivitamin bottle with tablets on wooden pedestal"
              width="1600"
              height="723"
              loading="lazy"
            />
          </picture>
          <div className="copy">
            <span className="eyebrow">Tablets &amp; capsules</span>
            <h2>Daily health, made simple</h2>
            <p>
              Vitamins, minerals, wellness and nutraceutical formulas in easy tablets, vegetarian
              capsules and softgels.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="btn" to="/tablets">
                Shop tablets
              </Link>
              <Link className="btn ghost" to="/capsules">
                Shop capsules
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec wrap">
        <div className="sechead">
          <div>
            <h2>Popular stacks</h2>
            <p>Proven combinations, added to your basket in one tap.</p>
          </div>
        </div>
        <StacksSection />
      </section>

      <section className="sec wrap">
        <div className="sechead">
          <h2>Shop by format</h2>
        </div>
        <div className="formats">
          {Object.entries(FORMATS).map(([k, f]) => {
            const fp = resolveLiveProduct(
              FORMAT_IMG[k],
              (p) => (f.match || []).includes(p.form),
              productsById,
              products
            );
            return (
              <Link className="fmt" key={k} to={`/${k}`}>
                {fp && <img src={fp.img} alt="" width="96" height="96" loading="lazy" />}
                <div>
                  <h3>{f.name}</h3>
                  <p>{f.intro}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <ProductRail
        id="new"
        title="New in"
        linkLabel="Shop new"
        linkTo="/shop#new"
        products={newest}
        autoScroll
        interval={3700}
      />

      <UspCards />

      <section className="sec wrap">
        <div className="sechead">
          <div>
            <h2>Learn with RAG</h2>
            <p>Simple, science-backed guides to training and nutrition.</p>
          </div>
          <Link className="link" to="/blog">
            All articles
          </Link>
        </div>
        <div className="bgrid">
          {HOME_POSTS.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <SeoBlock
        title="RAG: protein, vitamins and supplements online in India"
        items={HOME_SEO}
      />

      <Newsletter />
    </>
  );
}
