import React, { useEffect, useState, useCallback } from 'react';
import { ragPublicFetch } from '../lib/api';

function StarRow({ value = 0, size = 16 }) {
  const n = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
  return (
    <span className="rv-stars" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={i <= n ? '#B08D4C' : 'none'}
          stroke={i <= n ? '#B08D4C' : '#CFC7BC'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

function fmtReviewDate(val) {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function ProductReviews({ product }) {
  const slug = product?.slug || product?.id || '';
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ count: 0, avgRating: 0 });
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const loadReviews = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const res = await ragPublicFetch(`/new-feedback?productSlug=${encodeURIComponent(slug)}`);
      const rows = Array.isArray(res?.data) ? res.data : [];
      setReviews(rows);
      setSummary({
        count: Number(res?.metadata?.count) || rows.length,
        avgRating: Number(res?.metadata?.avgRating) || 0,
      });
    } catch {
      // Keep storefront graceful when API is temporarily offline
      setReviews([]);
      setSummary({ count: 0, avgRating: 0 });
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadReviews();
    setMsg({ type: '', text: '' });
    setFormOpen(false);
  }, [loadReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (!customerName.trim()) {
      setMsg({ type: 'err', text: 'Please enter your name.' });
      return;
    }
    if (comment.trim().length < 5) {
      setMsg({ type: 'err', text: 'Please write at least 5 characters about this product.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await ragPublicFetch('/new-feedback', {
        method: 'POST',
        body: JSON.stringify({
          productSlug: slug,
          productName: product?.name || slug,
          customerName: customerName.trim(),
          customerMobile: customerMobile.trim(),
          customerEmail: customerEmail.trim(),
          rating,
          title: title.trim(),
          comment: comment.trim(),
        }),
      });
      setMsg({
        type: 'ok',
        text: res?.message || 'Thank you! Your review has been submitted for approval.',
      });
      setCustomerName('');
      setCustomerMobile('');
      setCustomerEmail('');
      setTitle('');
      setComment('');
      setRating(5);
      setFormOpen(false);
    } catch (err) {
      setMsg({ type: 'err', text: err?.message || 'Could not submit review. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rv-sec wrap" id="reviews" aria-labelledby="reviews-heading">
      <div className="rv-head">
        <div>
          <h2 id="reviews-heading">Customer Reviews</h2>
          <div className="rv-sum">
            <StarRow value={summary.avgRating} size={17} />
            {summary.count > 0 ? (
              <span>
                <strong>{summary.avgRating}</strong> / 5 · Based on {summary.count} verified review{summary.count > 1 ? 's' : ''}
              </span>
            ) : (
              <span>Be the first to review {product?.name}</span>
            )}
          </div>
        </div>
        <button
          type="button"
          className="btn ghost sm"
          onClick={() => {
            setMsg({ type: '', text: '' });
            setFormOpen((v) => !v);
          }}
        >
          {formOpen ? 'Cancel' : 'Write a review'}
        </button>
      </div>

      {msg.text && (
        <div className={`rv-alert ${msg.type === 'ok' ? 'ok' : 'err'}`} role="status">
          {msg.text}
        </div>
      )}

      {formOpen && (
        <form className="rv-form" onSubmit={handleSubmit}>
          <div className="rv-field rv-full">
            <label>Your rating</label>
            <div className="rv-star-picker" onMouseLeave={() => setHoverRating(0)}>
              {[1, 2, 3, 4, 5].map((i) => {
                const filled = i <= (hoverRating || rating);
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Rate ${i} star${i > 1 ? 's' : ''}`}
                    onMouseEnter={() => setHoverRating(i)}
                    onClick={() => setRating(i)}
                  >
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill={filled ? '#B08D4C' : 'none'}
                      stroke={filled ? '#B08D4C' : '#CFC7BC'}
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                );
              })}
              <span>{rating} / 5</span>
            </div>
          </div>

          <div className="rv-field">
            <label htmlFor="rv-name">Your name *</label>
            <input
              id="rv-name"
              required
              maxLength={120}
              placeholder="e.g. Rahul Patel"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="rv-field">
            <label htmlFor="rv-mobile">Mobile (optional)</label>
            <input
              id="rv-mobile"
              maxLength={24}
              placeholder="+91 9876543210"
              value={customerMobile}
              onChange={(e) => setCustomerMobile(e.target.value)}
            />
          </div>

          <div className="rv-field">
            <label htmlFor="rv-email">Email (optional)</label>
            <input
              id="rv-email"
              type="email"
              maxLength={160}
              placeholder="you@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />
          </div>

          <div className="rv-field">
            <label htmlFor="rv-title">Headline (optional)</label>
            <input
              id="rv-title"
              maxLength={160}
              placeholder="e.g. Smooth mixability & great taste"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="rv-field rv-full">
            <label htmlFor="rv-comment">Your review *</label>
            <textarea
              id="rv-comment"
              required
              rows={4}
              maxLength={2000}
              placeholder="Share your experience with taste, mixability, and results..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="rv-full rv-form-actions">
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit review'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rv-empty">Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="rv-empty">
          No published reviews yet for {product?.name}. Click <strong>Write a review</strong> above to share your feedback.
        </div>
      ) : (
        <div className="rv-list">
          {reviews.map((r) => (
            <article key={r._id} className="rv-card">
              <div className="rv-card-top">
                <StarRow value={r.rating} size={15} />
                <span className="rv-date">{fmtReviewDate(r.createdAt)}</span>
              </div>
              {r.title && <h3>{r.title}</h3>}
              <p className="rv-comment">{r.comment}</p>
              <div className="rv-author">
                <strong>{r.customerName}</strong>
                {r.verifiedPurchase && <span className="rv-verified">Verified buyer</span>}
              </div>
              {r.adminReply && (
                <div className="rv-reply">
                  <strong>RAG Nutrition</strong>
                  <p>{r.adminReply}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
