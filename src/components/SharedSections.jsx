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
    <Link className="bl-card" to={`/${post.slug}`}>
      <div className="bl-thumb">
        {lead && <img src={lead.img} alt={post.title} width="320" height="320" loading="lazy" />}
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
