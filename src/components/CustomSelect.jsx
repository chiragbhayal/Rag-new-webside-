import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icons';

export function CustomSelect({
  id,
  name,
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  searchable = true,
  searchPlaceholder = 'Search…',
  compact = false,
  alignRight = false
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  const normalized = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const selected = normalized.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalized;
    return normalized.filter((o) => o.label.toLowerCase().includes(q));
  }, [normalized, query]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    if (searchable && searchRef.current) {
      setTimeout(() => searchRef.current && searchRef.current.focus(), 10);
    }
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, searchable]);

  const choose = (val) => {
    if (onChange) onChange(val);
    setOpen(false);
    setQuery('');
  };

  return (
    <div
      className={`csel${open ? ' open' : ''}${compact ? ' compact' : ''}${
        alignRight ? ' align-right' : ''
      }`}
      ref={wrapRef}
    >
      {name && <input type="hidden" name={name} value={value || ''} />}
      <button
        id={id}
        type="button"
        className="csel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setQuery('');
        }}
      >
        <span className={selected ? '' : 'csel-ph'}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon name="down" className="i csel-chev" />
      </button>

      {open && (
        <div className="csel-menu" role="listbox">
          {searchable && (
            <div className="csel-search">
              <Icon name="search" className="i" />
              <input
                ref={searchRef}
                type="text"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          )}
          <div className="csel-list">
            {filtered.length > 0 ? (
              filtered.map((opt) => {
                const isActive = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`csel-opt${isActive ? ' active' : ''}`}
                    onClick={() => choose(opt.value)}
                  >
                    <span>{opt.label}</span>
                    {isActive && (
                      <svg
                        className="csel-check"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="csel-empty">No options found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
