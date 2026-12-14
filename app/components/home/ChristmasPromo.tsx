"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslation } from "@/app/i18n/hooks";
import { links } from "@/app/config/links";

// Automatic cutoff: January 1, 2027 at 00:00 Venezuela time (UTC-4).
// Preview override in browser: ?navidad=1 (force on) or ?navidad=0 (preview Jan 1 state).
const PROMO_END_MS = Date.parse("2027-01-01T00:00:00-04:00");

const PROMO_WHATSAPP =
  "https://wa.me/584121785954?text=Hola%20Sinblix%20%E2%9D%84%EF%B8%8F%20Quiero%20aprovechar%20la%20promo%20Navidad%20Congelada%20de%20Aria";

const PROMO = {
  es: {
    name: "Navidad Congelada",
    navLabel: "❄️ Navidad",
    eyebrow: "❄️ Especial Diciembre · Hasta el 31 de diciembre",
    posBadge: "+ 30 días gratis en Sinblix POS",
    titleLead: "Navidad Congelada: tu precio ",
    titleEm: "congelado de por vida.",
    lead: "Contrata Aria (tu asistente con IA que responde el WhatsApp de tu negocio 24/7) antes del 31 de diciembre y mantén tarifa especial para siempre mientras tu plan siga activo:",
    perMonth: "/mes",
    ctaPrimary: "❄️ Congelar mi precio por WhatsApp",
    ctaSecondary: "Probar Sinblix POS 30 días gratis",
    topbarCta: "Ver oferta →",
    countdown: (days: number) =>
      days <= 0
        ? "¡Últimas horas! Aria desde $10/mes de por vida"
        : days === 1
          ? "queda 1 día · Aria desde $10/mes de por vida"
          : `faltan ${days} días · Aria desde $10/mes de por vida`,
    plans: [
      { name: "Aria Básico", oldPrice: "$15", price: "$10", detail: "Hasta 1.000 respuestas al mes", featured: false },
      { name: "Aria Pro ★", oldPrice: "$29", price: "$25", detail: "Hasta 3.000 respuestas al mes", featured: true },
      { name: "Aria Negocio", oldPrice: "$49", price: "$40", detail: "Hasta 8.000 respuestas al mes", featured: false },
    ],
    text: "Contrata antes del 31 de diciembre y pagas $10 al mes para siempre (precio normal $15).",
    prices:
      "contrata Aria antes del 31 de diciembre de 2026 y pagas $10, $25 o $40 al mes para siempre, mientras tu plan siga activo.",
  },
  en: {
    name: "Frozen Christmas",
    navLabel: "❄️ Holiday",
    eyebrow: "❄️ December Special · Until December 31",
    posBadge: "+ 30-day free trial on Sinblix POS",
    titleLead: "Frozen Christmas: your price ",
    titleEm: "locked in for life.",
    lead: "Sign up for Aria (your 24/7 AI WhatsApp assistant) before December 31 and keep your holiday rate forever while your plan stays active:",
    perMonth: "/mo",
    ctaPrimary: "❄️ Lock in my price on WhatsApp",
    ctaSecondary: "Try Sinblix POS free for 30 days",
    topbarCta: "See offer →",
    countdown: (days: number) =>
      days <= 0
        ? "Final hours! Aria from $10/mo for life"
        : days === 1
          ? "1 day left · Aria from $10/mo for life"
          : `${days} days left · Aria from $10/mo for life`,
    plans: [
      { name: "Aria Basic", oldPrice: "$15", price: "$10", detail: "Up to 1,000 replies a month", featured: false },
      { name: "Aria Pro ★", oldPrice: "$29", price: "$25", detail: "Up to 3,000 replies a month", featured: true },
      { name: "Aria Business", oldPrice: "$49", price: "$40", detail: "Up to 8,000 replies a month", featured: false },
    ],
    text: "Sign up before December 31 and pay $10 a month for life (regular price $15).",
    prices:
      "sign up for Aria before December 31, 2026 and pay $10, $25 or $40 a month for life while your plan stays active.",
  },
} as const;

const SERVER_STATE = { active: false, daysLeft: 0 };
let cachedClientState: { active: boolean; daysLeft: number } | null = null;
const emptySubscribe = () => () => {};

function getClientSnapshot() {
  if (!cachedClientState) {
    const now = Date.now();
    let active = now < PROMO_END_MS;
    const param = new URLSearchParams(window.location.search).get("navidad");
    if (param === "1") active = true;
    else if (param === "0") active = false;

    // Venezuela time (UTC-4)
    const vzDate = new Date(now - 4 * 3600 * 1000);
    const day =
      vzDate.getUTCFullYear() === 2026 && vzDate.getUTCMonth() === 11
        ? vzDate.getUTCDate()
        : 31;
    const daysLeft = Math.max(0, 31 - day);
    cachedClientState = { active, daysLeft };
  }
  return cachedClientState;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

export function useChristmasState() {
  return useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
}

export function ChristmasSnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { active } = useChristmasState();

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = false;
    let rafId = 0;
    let flakes: Array<{ x: number; y: number; r: number; vy: number; vx: number; o: number }> = [];

    const measure = () => {
      const rect = parent.getBoundingClientRect();
      const nextW = Math.max(320, Math.round(rect.width));
      const nextH = Math.max(120, Math.round(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      canvas.width = width;
      canvas.height = height;
    };

    const seed = () => {
      measure();
      const count = width < 640 ? 24 : 42;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.1,
        vy: 0.32 + Math.random() * 0.65,
        vx: -0.22 + Math.random() * 0.44,
        o: 0.22 + Math.random() * 0.48,
      }));
    };

    const tick = () => {
      if (!visible) {
        rafId = 0;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210, 236, 255, ${f.o})`;
        ctx.fill();

        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.025) * 0.16;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
        if (f.x > width + 4) f.x = -4;
        else if (f.x < -4) f.x = width + 4;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    seed();

    const ro = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    ro?.observe(parent);

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
              if (visible && !rafId) {
                measure();
                rafId = window.requestAnimationFrame(tick);
              }
            },
            { threshold: 0.02 }
          )
        : null;

    if (io) {
      io.observe(parent);
    } else {
      visible = true;
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}

export function ChristmasTopbar({ onHome = true }: { onHome?: boolean }) {
  const { language } = useTranslation();
  const { active, daysLeft } = useChristmasState();
  if (!active) return null;

  const promo = PROMO[language];
  const href = onHome ? "#navidad" : "/#navidad";

  return (
    <div className="xmas-topbar">
      <div className="xmas-topbar__inner">
        <p className="xmas-topbar__text">
          <span aria-hidden="true">❄️ </span>
          <strong>{promo.name}:</strong> {promo.countdown(daysLeft)}
        </p>
        <a className="xmas-topbar__link" href={href}>
          {promo.topbarCta}
        </a>
      </div>
    </div>
  );
}

export function ChristmasHeaderLights() {
  const { active } = useChristmasState();
  if (!active) return null;

  const palette = [
    { fill: "#ff7a2f", cls: "xmas-bulb--a" },
    { fill: "#9fd8ff", cls: "xmas-bulb--b" },
    { fill: "#ffb547", cls: "xmas-bulb--c" },
    { fill: "#f3eee6", cls: "xmas-bulb--b" },
    { fill: "#ff5c5c", cls: "xmas-bulb--a" },
  ];

  const count = 70;
  const step = 36;
  const totalW = count * step;
  let wire = "";

  const bulbs = Array.from({ length: count }, (_, i) => {
    const x1 = i * step;
    const x2 = (i + 1) * step;
    const xm = x1 + step / 2;
    wire += `M ${x1} 1 Q ${xm} 7.5 ${x2} 1 `;
    const b = palette[i % palette.length];
    return (
      <g key={i} className={b.cls}>
        <rect x={xm - 1.5} y={3.8} width={3} height={2.2} rx={0.5} fill="#26262b" />
        <circle cx={xm} cy={10.2} r={5.3} fill={b.fill} opacity={0.3} />
        <ellipse cx={xm} cy={9.9} rx={2.5} ry={3.5} fill={b.fill} />
        <ellipse cx={xm - 0.7} cy={9} rx={0.7} ry={1.1} fill="#ffffff" opacity={0.65} />
      </g>
    );
  });

  return (
    <div className="xmas-lights" aria-hidden="true">
      <svg
        width="100%"
        height="20"
        viewBox={`0 0 ${totalW} 20`}
        preserveAspectRatio="xMidYMin slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={wire} fill="none" stroke="#2c2c31" strokeWidth="1.15" />
        {bulbs}
      </svg>
    </div>
  );
}

export function ChristmasNavLink({
  base,
  onSelect,
}: {
  base: string;
  onSelect?: () => void;
}) {
  const { language } = useTranslation();
  const { active } = useChristmasState();
  if (!active) return null;

  return (
    <a className="xmas-nav-pill" href={`${base}#navidad`} onClick={onSelect}>
      {PROMO[language].navLabel}
    </a>
  );
}

export function ChristmasSection() {
  const { language } = useTranslation();
  const { active } = useChristmasState();
  if (!active) return null;

  const promo = PROMO[language];

  return (
    <section id="navidad" className="section xmas-sec">
      <ChristmasSnowCanvas />
      <div className="section__inner xmas">
        <div className="xmas__head">
          <div className="xmas__meta">
            <span className="eyebrow xmas__eyebrow">{promo.eyebrow}</span>
            <span className="pill xmas__pos-pill">{promo.posBadge}</span>
          </div>
          <h2 className="h2 xmas__title">
            {promo.titleLead}
            <em>{promo.titleEm}</em>
          </h2>
          <p className="xmas__lead">{promo.lead}</p>
        </div>

        <div className="xmas__grid">
          {promo.plans.map((plan) => (
            <div
              key={plan.name}
              className={`xmas__card sx-card${plan.featured ? " xmas__card--featured" : ""}`}
            >
              <span className="xmas__plan-name">{plan.name}</span>
              <div className="xmas__price-row">
                <span className="xmas__old-price">{plan.oldPrice}</span>
                <span className="xmas__price">{plan.price}</span>
                <span className="xmas__per">{promo.perMonth}</span>
              </div>
              <p className="xmas__detail">{plan.detail}</p>
            </div>
          ))}
        </div>

        <div className="xmas__actions">
          <a className="btn btn--accent btn--glow sx-btn" href={PROMO_WHATSAPP}>
            {promo.ctaPrimary}
          </a>
          <a className="btn btn--ghost sx-btn" href={links.trial}>
            {promo.ctaSecondary}
          </a>
        </div>
      </div>
    </section>
  );
}

export function ChristmasPriceNote() {
  const { language } = useTranslation();
  const { active } = useChristmasState();
  if (!active) return null;

  const promo = PROMO[language];
  return (
    <p className="prices__promo">
      <strong>{promo.name}:</strong> {promo.prices}
    </p>
  );
}

export function ChristmasPromo() {
  const { language } = useTranslation();
  const { active } = useChristmasState();
  if (!active) return null;

  const promo = PROMO[language];
  return (
    <div className="promo">
      <span className="promo__name">{promo.name}</span>
      <span className="promo__text">{promo.text}</span>
    </div>
  );
}
