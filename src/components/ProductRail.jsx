import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './ProductCard';
import { Icon } from './Icons';

export function ProductRail({
  id,
  title,
  linkLabel,
  linkTo,
  products,
  autoScroll = false,
  interval = 3000
}) {
  const railRef = useRef(null);
  const [paused, setPaused] = useState(false);

  const scroll = (dir) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: el.clientWidth * 0.8 * dir,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (!autoScroll || paused || !products || products.length < 2) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      const el = railRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) return;

      if (el.scrollLeft >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const card = el.querySelector('.card');
        const step = card ? card.offsetWidth + 16 : Math.round(el.clientWidth * 0.5);
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, interval);

    return () => clearInterval(timer);
  }, [autoScroll, paused, products, interval]);

  if (!products || !products.length) return null;

  return (
    <section
      className="sec wrap"
      id={id}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="sechead">
        <h2>{title}</h2>
        {linkTo && (
          <Link className="link" to={linkTo}>
            {linkLabel}
          </Link>
        )}
      </div>
      <div className="railwrap">
        <button
          className="rbtn prev"
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Previous"
        >
          <Icon name="left" />
        </button>
        <div className="rail" ref={railRef} role="list" aria-label={title}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <button
          className="rbtn next"
          type="button"
          onClick={() => scroll(1)}
          aria-label="Next"
        >
          <Icon name="right" />
        </button>
      </div>
    </section>
  );
}
