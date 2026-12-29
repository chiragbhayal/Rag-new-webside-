import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons";
import { STACKS } from "../data/siteData";
import { useStore } from "../context/StoreContext";

export function Breadcrumbs({ items }) {
  if (!items || !items.length) return null;
  return (
    <nav className="crumbs wrap" aria-label="Breadcrumb">
      <ol>
        {items.map((c, idx) =>
          c.to && idx < items.length - 1 ? (
            <li key={`${c.label}-${idx}`}>
              <Link to={c.to}>{c.label}</Link>
            </li>
          ) : (
            <li key={`${c.label}-${idx}`} aria-current="page">
              {c.label}
            </li>
          )
        )}
      </ol>
    </nav>
  );
}

function TrustLogo({ type, alt }) {
  return (
    <img
      src={`/assets/badges/${type}.png`}
      alt={alt}
      className="tlogo-img"
      width="58"
      height="58"
      loading="lazy"
    />
  );
}

function UspIcon({ type }) {
  switch (type) {
    case "authentic":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2.5 14.7 4.6l3.4-.3 1.1 3.2 2.9 1.8-.9 3.3.9 3.3-2.9 1.8-1.1 3.2-3.4-.3L12 21.5l-2.7-2.1-3.4.3-1.1-3.2-2.9-1.8.9-3.3-.9-3.3 2.9-1.8 1.1-3.2 3.4.3L12 2.5Z" />
          <path d="m8.8 12.2 2.2 2.2 4.4-4.5" />
        </svg>
      );
    case "shipping":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" />
          <path d="M2.8 12h18.4" />
          <path d="M12 2.8a14.5 14.5 0 0 1 0 18.4" />
          <path d="M12 2.8a14.5 14.5 0 0 0 0 18.4" />
        </svg>
      );
    case "compliant":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="9" r="6" />
          <path d="m9.5 9 1.8 1.8 3.4-3.5" />
          <path d="M8.5 14.3 7.5 21l4.5-2.3L16.5 21l-1-6.7" />
        </svg>
      );
    case "expert":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
          <rect x="3" y="13" width="4" height="6" rx="1.8" />
          <rect x="17" y="13" width="4" height="6" rx="1.8" />
          <path d="M19 19v.5a2.5 2.5 0 0 1-2.5 2.5H13" />
        </svg>
      );
  }
}

export function UspCards() {
  const { config } = useStore();
  return (
    <section className="sec wrap" aria-label="Why RAG">
      <div className="ucards">
        <div className="ucard">
          <div className="ic">
            <UspIcon type="authentic" />
          </div>
          <h3>100% authentic</h3>
          <p>Sealed packs with batch numbers. Buy direct from RAG and verify any pack online.</p>
          <Link className="uc-link" to="/authenticity">
            Check authenticity <Icon name="right" />
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <UspIcon type="shipping" />
          </div>
          <h3>India &amp; worldwide</h3>
          <p>Free delivery in India above ₹999. We also ship to selected countries worldwide.</p>
          <Link className="uc-link" to="/delivery-information">
            Delivery information <Icon name="right" />
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <UspIcon type="compliant" />
          </div>
          <h3>Registered &amp; compliant</h3>
          <p>FSSAI, GST and MSME registered. Products sourced from FSSAI-licensed manufacturers.</p>
          <Link className="uc-link" to="/our-quality">
            Our quality <Icon name="right" />
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <UspIcon type="expert" />
          </div>
          <h3>Talk to an expert</h3>
          <p>Not sure what to take? Message us and we will help you choose the right product.</p>
          <a className="uc-link" href={`https://wa.me/${config.whatsapp}`} rel="noopener noreferrer">
            Chat on WhatsApp <Icon name="right" />
          </a>
        </div>
      </div>
      <div className="certwrap">
        <p className="eyebrow certhead">Registered · Authentic · Trusted</p>
        <div className="pillwrap">
          {[
            { type: "fssai", title: "FSSAI", sub: `Reg. ${config.fssai}` },
            { type: "gst", title: "GST", sub: "Verified Business" },
            { type: "msme", title: "MSME / Udyam", sub: "Govt. Registered" },
            { type: "india", title: "Made in India", sub: "Proudly Indian" },
            { type: "genuine", title: "100% Authentic", sub: "Genuine Products" },
            { type: "sealed", title: "Tamper-Proof", sub: "Sealed & Batch Coded" },
            { type: "razorpay", title: "Razorpay", sub: "Secure Checkout" },
            { type: "cod", title: "COD", sub: "Cash on Delivery" }
          ].map((item) => (
            <div className="certpill" key={item.type}>
              <div className="cpicon">
                <TrustLogo type={item.type} alt={item.title} />
              </div>
              <div className="cptext">
                <b>{item.title}</b>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setDone(true);
    setEmail("");
  };

  return (
    <section className="sec wrap">
      <div className="news">
        <div>
          <h2>Get 10% off your first order</h2>
          <p>Join the RAG list for new launches, training tips and member-only offers.</p>
        </div>
        <form onSubmit={onSubmit}>
          <label className="sr" htmlFor="nemail">
            Email address
          </label>
          <input
            id="nemail"
            type="email"
            required
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn" type="submit">
            Sign up
          </button>
        </form>
        {done && (
          <p className="msg">Thanks! Use code WELCOME10 for 10% off your first order.</p>
        )}
      </div>
    </section>
  );
}

export function SeoBlock({ title, items }) {
  if (!items || !items.length) return null;
  return (
    <section className="sec wrap">
      <div className="seotext">
        <h2>{title}</h2>
        {items.map(([q, a]) => (
          <div key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StacksSection() {
  const { productsById, catalogLoading, fmt, addStack } = useStore();
  return (
    <div className="stacks">
      {STACKS.map((stack) => {
        const ps = stack.ids.map((id) => productsById[id]).filter(Boolean);
        const total = ps.reduce((acc, p) => {
          const mn = Math.min(...p.sizes.map((s) => s.price));
          return acc + mn;
        }, 0);
        return (
          <article className="stack" key={stack.name}>
            <div className="simgs">
              {ps.map((p) =>
                p.img ? (
                  <img
                    key={p.id}
                    src={p.img}
                    alt={`RAG ${p.name}`}
                    width="200"
                    height="200"
                    loading="lazy"
                  />
                ) : null
              )}
            </div>
            <div className="sbody">
              <h3>{stack.name}</h3>
              <p>{stack.desc}</p>
              <ul>
                {ps.map((p) => (
                  <li key={p.id}>{p.name}</li>
                ))}
              </ul>
              <div className="sfoot">
                <span className="price">
                  <small>Together</small> {catalogLoading && total === 0 ? "…" : fmt(total)}
                </span>
                <button className="btn sm" type="button" disabled={catalogLoading || ps.length === 0} onClick={() => addStack(stack.ids)}>
                  Add stack
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function PostCard({ post }) {
  const { productsById } = useStore();
  const lead = productsById[post.leadId];
  const imgSrc = post.img || lead?.img || '';
  const isBanner = Boolean(post.img) || imgSrc.includes('/img/blog/');
  return (
    <Link className="bl-card" to={`/${post.slug}`}>
      <div className="bl-thumb">
        {imgSrc && (
          <img
            src={imgSrc}
            alt={post.title}
            width="2000"
            height="1350"
            className={isBanner ? 'is-banner' : undefined}
            loading="lazy"
          />
        )}
      </div>
      <div className="bl-cbody">
        <div className="bl-cmeta">
          <span className="bl-tag">{post.kind}</span>
          <span>RAG Guide</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.desc}</p>
        <div className="bl-foot">
          <span>Read article</span>
          <span className="bl-read">
            Read <Icon name="right" />
          </span>
        </div>
      </div>
    </Link>
  );
}
