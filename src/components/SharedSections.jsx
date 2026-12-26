import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons";
import { SEALS, STACKS } from "../data/siteData";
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

function SealBadge({ index, main, ring, sub }) {
  const pid = `sp${index}`;
  const fs = main.length <= 3 ? 30 : main.length <= 5 ? 25 : 21;
  return (
    <svg
      className="seal"
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${main} ${sub.toLowerCase()}`}
    >
      <defs>
        <path id={pid} d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
      </defs>
      <circle cx="100" cy="100" r="97" fill="#0E0E0E" />
      <circle cx="100" cy="100" r="91" fill="none" stroke="#B08D4C" strokeWidth="2" />
      <circle
        cx="100"
        cy="100"
        r="56"
        fill="none"
        stroke="#B08D4C"
        strokeWidth="1.2"
        strokeDasharray="2 3"
      />
      <text fontFamily="Outfit,Arial,sans-serif" fontSize="11.5" fontWeight="600" fill="#D4B97F">
        <textPath href={`#${pid}`} startOffset="0" textLength="448" lengthAdjust="spacing">
          {ring + ring}
        </textPath>
      </text>
      <text
        x="100"
        y={Math.round(104 + fs * 0.32)}
        textAnchor="middle"
        fontFamily="Outfit,Arial,sans-serif"
        fontSize={fs}
        fontWeight="800"
        fill="#FFFFFF"
        letterSpacing="1"
      >
        {main}
      </text>
      <text
        x="100"
        y={Math.round(128 + fs * 0.1)}
        textAnchor="middle"
        fontFamily="Outfit,Arial,sans-serif"
        fontSize="9.5"
        fontWeight="600"
        fill="#D4B97F"
        letterSpacing="2"
      >
        {sub}
      </text>
      <path d="M86 66 l14 -10 l14 10" fill="none" stroke="#B08D4C" strokeWidth="2" />
    </svg>
  );
}

export function UspCards() {
  const { config } = useStore();
  return (
    <section className="sec wrap" aria-label="Why RAG">
      <div className="ucards">
        <div className="ucard">
          <div className="ic">
            <Icon name="shield" />
          </div>
          <h3>100% authentic</h3>
          <p>Sealed packs with batch numbers. Buy direct from RAG and verify any pack online.</p>
          <Link className="link" to="/authenticity">
            Check authenticity
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <Icon name="truck" />
          </div>
          <h3>India &amp; worldwide</h3>
          <p>Free delivery in India above ₹999. We also ship to selected countries worldwide.</p>
          <Link className="link" to="/delivery-information">
            Delivery information
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <Icon name="shield" />
          </div>
          <h3>Registered &amp; compliant</h3>
          <p>FSSAI, GST and MSME registered. Products sourced from FSSAI-licensed manufacturers.</p>
          <Link className="link" to="/our-quality">
            Our quality
          </Link>
        </div>
        <div className="ucard">
          <div className="ic">
            <Icon name="chat" />
          </div>
          <h3>Talk to an expert</h3>
          <p>Not sure what to take? Message us and we will help you choose the right product.</p>
          <a className="link" href={`https://wa.me/${config.whatsapp}`} rel="noopener noreferrer">
            Chat on WhatsApp
          </a>
        </div>
      </div>
      <div className="certwrap">
        <p className="eyebrow" style={{ textAlign: "center", display: "block" }}>
          Registered · Authentic · Trusted
        </p>
        <div className="seals">
          {SEALS.map(([main, ring, sub], i) => (
            <SealBadge key={main} index={i} main={main} ring={ring} sub={sub} />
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
  const { productsById, fmt, addStack } = useStore();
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
              {ps.map((p) => (
                <img
                  key={p.id}
                  src={p.img}
                  alt={`RAG ${p.name}`}
                  width="200"
                  height="200"
                  loading="lazy"
                />
              ))}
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
                  <small>Together</small> {fmt(total)}
                </span>
                <button className="btn sm" type="button" onClick={() => addStack(stack.ids)}>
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
  return (
    <article className="post">
      <Link className="pi" to={`/${post.slug}`}>
        {lead && <img src={lead.img} alt="" width="640" height="640" loading="lazy" />}
      </Link>
      <div className="b">
        <span className="k">{post.kind}</span>
        <h3>
          <Link to={`/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.desc}</p>
        <Link className="link" to={`/${post.slug}`} style={{ marginTop: "auto" }}>
          Read article
        </Link>
      </div>
    </article>
  );
}
