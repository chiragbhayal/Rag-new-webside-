import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './ProductCard';
import { Icon } from './Icons';

export function ProductRail({ id, title, linkLabel, linkTo, products }) {
  const railRef = useRef(null);

  const scroll = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: railRef.current.clientWidth * 0.8 * dir,
      behavior: 'smooth'
    });
  };

  if (!products || !products.length) return null;

  return (
    <section className="sec wrap" id={id}>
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
