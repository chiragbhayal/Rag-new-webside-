import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function ProductCard({ product }) {
  const { fmt, addToCart } = useStore();
  if (!product) return null;

  const minPrice = Math.min(...product.sizes.map((s) => s.price));
  const hasOptions = product.flavours.length > 1 || product.sizes.length > 1;
  const tag = product.tags.includes('best')
    ? { cls: 'tag b', label: 'Bestseller' }
    : product.tags.includes('trend')
      ? { cls: 'tag t', label: 'Trending' }
      : product.tags.includes('new')
        ? { cls: 'tag n', label: 'New' }
        : null;

  const metaParts = [];
  if (product.flavours.length > 0) metaParts.push(`${product.flavours.length} flavour${product.flavours.length > 1 ? 's' : ''}`);
  metaParts.push(product.sizes.map((s) => s.label).join(' / '));

  return (
    <article className="card">
      <Link className="imgbox" to={product.url}>
        {tag && <span className={tag.cls}>{tag.label}</span>}
        {product.img && (
          <img src={product.img} alt={`RAG ${product.name}`} width="400" height="400" loading="lazy" />
        )}
      </Link>
      <span className="form">{product.form}</span>
      <h3>
        <Link to={product.url}>{product.name}</Link>
      </h3>
      <div className="meta">{metaParts.join(' · ')}</div>
      <div className="price">
        <small>From</small> {fmt(minPrice)}
      </div>
      {hasOptions ? (
        <Link className="btn" to={product.url}>
          Choose options
        </Link>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => addToCart(product.id, product.sizes[0]?.label, product.flavours[0] || '', 1)}
        >
          Add to basket
        </button>
      )}
    </article>
  );
}
