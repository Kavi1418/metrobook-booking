import { ArrowDown, Coffee, Flame, Scissors, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "../hooks/useInView";
import TiltCard from "./TiltCard";
import Venue3DViewer from "./Venue3DViewer";

const MARQUEE_ITEMS = [
  "PRECISION HAIRCUTS",
  "STRAIGHT-RAZOR SHAVES",
  "BEARD SCULPTING",
  "AROMATIC HOT TOWELS",
  "PRIVATE LOUNGE",
  "COMPLIMENTARY ESPRESSO",
  "SCALP THERAPY",
];

const RITUAL_STEPS = [
  {
    step: "01",
    title: "Arrive & Unwind",
    subtitle: "The Lounge Welcome",
    description:
      "Step away from the rush. Enjoy a complimentary craft espresso or chilled beverage in our leather-seated lounge before your chair is ready.",
    icon: Coffee,
  },
  {
    step: "02",
    title: "Tailored Craft",
    subtitle: "Consultation & Precision Cut",
    description:
      "Your barber starts with a one-on-one style consultation, followed by crisp scissor work, seamless fades, and razor-sharp detailing.",
    icon: Scissors,
  },
  {
    step: "03",
    title: "The Hot-Towel Finish",
    subtitle: "Steam, Lather & Reset",
    description:
      "Essential-oil steam towels, warm lather neck shave, cooling tonic mist, and matte styling so you leave looking and feeling sharpest.",
    icon: Flame,
  },
];

const LOUNGE_PERKS = [
  {
    icon: Timer,
    title: "Zero Waiting Room Guesswork",
    text: "Every barber chair runs on dedicated real-time appointment slots.",
  },
  {
    icon: Sparkles,
    title: "Spa-Grade Detailing",
    text: "Tea-tree wash, charcoal facial masks, and aromatic hot-towel recovery.",
  },
  {
    icon: ShieldCheck,
    title: "Consistent Standards",
    text: "Sterilized tools, seasoned master barbers, and upfront transparent rates.",
  },
];

export default function BarberShowcase({ onBookClick }) {
  const [revealed, setRevealed] = useState(false);
  const [ritualRef, ritualVisible] = useInView();
  const [perksRef, perksVisible] = useInView();

  useEffect(() => {
    const id = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="barber-exp-wrap">
      {/* Cinematic Speakeasy / Lounge Hero */}
      <section className={`barber-hero ${revealed ? "is-revealed" : ""}`}>
        <div
          className="barber-hero-bg"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1600&q=85)",
          }}
        />
        <div className="barber-hero-overlay" />

        <div className="container barber-hero-inner">
          <div className="barber-hero-copy">
            <span className="barber-kicker">MetroBook Barber Lounge</span>
            <h1 className="barber-hero-title">
              Where classic barber craft meets lounge-level calm.
            </h1>
            <p className="barber-hero-subtitle">
              More than a quick haircut. Reserve a private chair for precision cuts, straight-razor
              hot-towel shaves, and unhurried grooming—with real-time slot booking.
            </p>

            <div className="barber-hero-actions">
              <button type="button" className="btn btn-primary" onClick={onBookClick}>
                Choose Your Service
                <ArrowDown size={15} />
              </button>
              <a href="#barber-ritual" className="btn btn-secondary">
                Explore the Ritual
              </a>
            </div>
          </div>

          <div className="barber-hero-badge-card">
            <div className="barber-badge-stat">
              <strong>45 – 75 min</strong>
              <span>Unhurried Sessions</span>
            </div>
            <div className="barber-badge-divider" />
            <div className="barber-badge-stat">
              <strong>Complimentary</strong>
              <span>Espresso & Hot Towel</span>
            </div>
            <div className="barber-badge-divider" />
            <div className="barber-badge-stat">
              <strong>Live Slots</strong>
              <span>Instant Chair Booking</span>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Animated Marquee */}
      <div className="barber-marquee" aria-hidden="true">
        <div className="barber-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={`${text}-${idx}`} className="barber-marquee-item">
              {text}
              <span className="barber-marquee-dot">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3-Step Grooming Ritual (Scroll Animated) */}
      <section id="barber-ritual" ref={ritualRef} className="container barber-ritual-section">
        <div className="section-header-row" style={{ marginBottom: 34 }}>
          <div>
            <span className="section-kicker">The Grooming Experience</span>
            <h2 className="section-heading">Every visit follows a three-part ritual.</h2>
          </div>
          <p className="section-lead">
            Inspired by modern members-club barbershops—unhurried pacing, warm hospitality, and
            consistent attention to detail.
          </p>
        </div>

        <div className={`barber-ritual-grid anim-group ${ritualVisible ? "is-visible" : ""}`}>
          {RITUAL_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <TiltCard key={item.step} className="barber-ritual-card" delayMs={idx * 120}>
                <div className="barber-ritual-head">
                  <span className="barber-ritual-step">{item.step}</span>
                  <span className="detail-icon-wrap">
                    <Icon size={17} />
                  </span>
                </div>
                <span className="barber-ritual-sub">{item.subtitle}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Interactive 3D Studio Tour + Lounge Perks */}
      <section className="barber-studio-band">
        <div className="container barber-studio-grid">
          <div>
            <span className="section-kicker">Interactive 3D Chair & Studio</span>
            <h2 className="section-heading" style={{ marginBottom: 14 }}>
              Step inside the studio before you book.
            </h2>
            <p className="section-lead" style={{ marginBottom: 24 }}>
              Drag to inspect our grooming station in 3D, then pick an available time slot on any
              barber package below.
            </p>

            <div ref={perksRef} className={`barber-perks-list anim-group ${perksVisible ? "is-visible" : ""}`}>
              {LOUNGE_PERKS.map((perk, idx) => {
                const Icon = perk.icon;
                return (
                  <TiltCard key={perk.title} className="barber-perk-item" delayMs={idx * 100}>
                    <div className="about-feature-icon">
                      <Icon size={16} />
                    </div>
                    <div>
                      <h4>{perk.title}</h4>
                      <p>{perk.text}</p>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </div>

          <div>
            <Venue3DViewer categorySlug="barber-shop" height={360} label="Barber Studio" />
          </div>
        </div>
      </section>
    </div>
  );
}
