import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import blogsData from '../data/blogs.json';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs, Newsletter } from '../components/SharedSections';
import { ProductCard } from '../components/ProductCard';
import { Icon } from '../components/Icons';

function parseBlogHtml(rawHtml, productsById) {
  const articleMatch = rawHtml.match(/<div class="prose">([\s\S]*?)<\/div><\/article>/i);
  const inner = articleMatch ? articleMatch[1] : rawHtml;

  const metaMatch = inner.match(/<span class="meta">([\s\S]*?)<\/span>/i);
  const metaText = metaMatch ? metaMatch[1].replace(/<[^>]+>/g, '').trim() : '';
  const metaParts = metaText.split('·').map((s) => s.trim()).filter(Boolean);
  const category = metaParts[0] || 'Guide';
  const date = metaParts[1] || '';
  const author = metaParts[2] || 'RAG Nutrition Team';

  const imgMatch = inner.match(/<img[^>]+src="([^"]+)"[^>]*>/i);
  let heroImg = imgMatch ? imgMatch[1] : '';
  const staticProdImgMatch = heroImg.match(/^\/assets\/img\/p\/([a-z0-9-]+)\.[a-z0-9]+$/i);
  if (staticProdImgMatch) {
    const liveProduct = productsById[staticProdImgMatch[1].toLowerCase()];
    heroImg = liveProduct?.img || '';
  }

  let body = inner
    .replace(/<span class="meta">[\s\S]*?<\/span>/i, '')
    .replace(/<h1>[\s\S]*?<\/h1>/i, '')
    .replace(/<img[^>]*>/i, '')
    .trim();

  const headings = [];
  let idx = 0;
  body = body.replace(/<h2>([\s\S]*?)<\/h2>/gi, (_, text) => {
    const clean = text.replace(/<[^>]+>/g, '').trim();
    const id = `sec-${idx++}`;
    headings.push({ id, text: clean });
    return `<h2 id="${id}">${text}</h2>`;
  });

  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const readMins = Math.max(2, Math.round(words / 200));

  const relatedIds = [];
  const cardRe = /<article class="card"[\s\S]*?href="\/([a-z0-9-]+)"/gi;
  let cm;
  while ((cm = cardRe.exec(rawHtml))) {
    const pid = cm[1];
    if (productsById[pid] && !relatedIds.includes(pid)) relatedIds.push(pid);
  }

  return { category, date, author, heroImg, body, headings, readMins, relatedIds };
}

export function BlogIndexPage() {
  const { productsById } = useStore();
  const [activeCat, setActiveCat] = useState('All');

  const allPosts = useMemo(() => {
    return Object.values(blogsData.posts).map((post) => {
      const parsed = parseBlogHtml(post.html, productsById);
      return { ...post, ...parsed };
    });
  }, [productsById]);

  const categories = useMemo(
    () => ['All', ...new Set(allPosts.map((p) => p.category).filter(Boolean))],
    [allPosts]
  );

  const visiblePosts = useMemo(
    () => (activeCat === 'All' ? allPosts : allPosts.filter((p) => p.category === activeCat)),
    [allPosts, activeCat]
  );

  const featured = activeCat === 'All' ? visiblePosts[0] : null;
  const gridPosts = featured ? visiblePosts.slice(1) : visiblePosts;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blog' }]} />

      <section className="wrap">
        <div className="lhead" style={{ marginBottom: 24 }}>
          <span className="eyebrow" style={{ marginBottom: 8 }}>
            RAG Journal
          </span>
          <h1>Training &amp; nutrition guides</h1>
          <p>
            Simple, practical, science-backed guides on protein, supplements, training and daily
            health — written for Indian diets and lifestyles.
          </p>
        </div>

        {featured && (
          <Link className="bl-feat" to={`/${featured.slug}`}>
            <div className="bl-feat-media">
              {featured.heroImg && (
                <img
                  src={featured.heroImg}
                  alt={featured.heading}
                  width="2000"
                  height="1350"
                  className={featured.heroImg.includes('/img/blog/') ? 'is-banner' : undefined}
                />
              )}
            </div>
            <div className="bl-feat-copy">
              <div className="bl-feat-meta">
                <span className="art-cat" style={{ margin: 0 }}>
                  {featured.category}
                </span>
                <span>{featured.readMins} min read</span>
                {featured.date && <span>{featured.date}</span>}
              </div>
              <h2>{featured.heading}</h2>
              <p>{featured.description}</p>
              <span className="bl-cta">
                Read guide <Icon name="right" />
              </span>
            </div>
          </Link>
        )}

        <nav className="chips" aria-label="Filter articles" style={{ paddingTop: 6, marginBottom: 18 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip${activeCat === cat ? ' on' : ''}`}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </nav>

        <div className="bgrid">
          {gridPosts.map((post) => (
            <Link key={post.slug} className="bl-card" to={`/${post.slug}`}>
              <div className="bl-thumb">
                {post.heroImg && (
                  <img
                    src={post.heroImg}
                    alt={post.heading}
                    width="2000"
                    height="1350"
                    className={post.heroImg.includes('/img/blog/') ? 'is-banner' : undefined}
                    loading="lazy"
                  />
                )}
              </div>
              <div className="bl-cbody">
                <div className="bl-cmeta">
                  <span className="bl-tag">{post.category}</span>
                  <span>{post.readMins} min read</span>
                </div>
                <h3>{post.heading}</h3>
                <p>{post.description}</p>
                <div className="bl-foot">
                  <span>{post.date || 'RAG Guide'}</span>
                  <span className="bl-read">
                    Read <Icon name="right" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Newsletter />
    </>
  );
}

export function BlogPostPage({ post }) {
  const { config, productsById } = useStore();

  const parsed = useMemo(() => parseBlogHtml(post.html, productsById), [post.html, productsById]);
  const relatedProducts = useMemo(
    () => parsed.relatedIds.map((id) => productsById[id]).filter(Boolean),
    [parsed.relatedIds, productsById]
  );

  const moreGuides = useMemo(() => {
    return Object.values(blogsData.posts)
      .filter((p) => p.slug !== post.slug)
      .slice(0, 3)
      .map((p) => ({ ...p, ...parseBlogHtml(p.html, productsById) }));
  }, [post.slug, productsById]);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Blog', to: '/blog' },
          { label: post.heading }
        ]}
      />

      <section className="wrap">
        <div className="art-hero">
          <div className="art-hero-copy">
            <span className="art-cat">{parsed.category}</span>
            <h1>{post.heading}</h1>
            <div className="art-meta">
              {parsed.date && <span>{parsed.date}</span>}
              <span>{parsed.author}</span>
              <span>{parsed.readMins} min read</span>
            </div>
            {post.description && <p className="art-lead">{post.description}</p>}
            <div className="art-ctas">
              {relatedProducts.length > 0 && (
                <a className="btn" href="#related-products">
                  Shop featured products
                </a>
              )}
              <Link className="btn ghost" to="/blog">
                All guides
              </Link>
            </div>
          </div>

          {parsed.heroImg && (
            <div className="art-hero-media">
              <img
                src={parsed.heroImg}
                alt={post.heading}
                width="2000"
                height="1350"
                className={parsed.heroImg.includes('/img/blog/') ? 'is-banner' : undefined}
              />
            </div>
          )}
        </div>
      </section>

      <section className="wrap art-layout">
        <article className="art-body">
          <div className="prose art-prose" dangerouslySetInnerHTML={{ __html: parsed.body }} />
        </article>

        <aside className="art-side">
          {parsed.headings.length > 0 && (
            <div className="art-toc">
              <h3>In this guide</h3>
              <ol>
                {parsed.headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="art-help">
            <span className="eyebrow">Need guidance?</span>
            <h3>Not sure what suits your goal?</h3>
            <p>Talk directly to our nutrition team on WhatsApp for quick, honest advice.</p>
            <a
              className="btn gold block"
              href={`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(
                `Hi RAG, I just read "${post.heading}" and have a quick question.`
              )}`}
              rel="noopener noreferrer"
            >
              <Icon name="wa" />
              Chat on WhatsApp
            </a>
          </div>
        </aside>
      </section>

      {relatedProducts.length > 0 && (
        <section className="sec wrap" id="related-products">
          <div className="sechead">
            <div>
              <h2>Featured in this guide</h2>
              <p>Shop the exact RAG supplements mentioned above.</p>
            </div>
            <Link className="link" to="/shop">
              View all products
            </Link>
          </div>
          <div className="grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {moreGuides.length > 0 && (
        <section className="sec wrap">
          <div className="sechead">
            <div>
              <h2>More guides</h2>
              <p>Keep learning with our latest nutrition articles.</p>
            </div>
            <Link className="link" to="/blog">
              All guides
            </Link>
          </div>
          <div className="bgrid">
            {moreGuides.map((g) => (
              <Link key={g.slug} className="bl-card" to={`/${g.slug}`}>
                <div className="bl-thumb">
                  {g.heroImg && (
                    <img
                      src={g.heroImg}
                      alt={g.heading}
                      width="2000"
                      height="1350"
                      className={g.heroImg.includes('/img/blog/') ? 'is-banner' : undefined}
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="bl-cbody">
                  <div className="bl-cmeta">
                    <span className="bl-tag">{g.category}</span>
                    <span>{g.readMins} min read</span>
                  </div>
                  <h3>{g.heading}</h3>
                  <div className="bl-foot">
                    <span>{g.date || 'RAG Guide'}</span>
                    <span className="bl-read">
                      Read <Icon name="right" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Newsletter />
    </>
  );
}
