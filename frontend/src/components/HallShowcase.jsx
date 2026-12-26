import {
  ArrowDown,
  Building2,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Car,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useInView } from "../hooks/useInView";
import TiltCard from "./TiltCard";
import Venue3DViewer from "./Venue3DViewer";

const HALL_MARQUEE = [
  "KALYANA MANDAPAMS",
  "WEDDING RECEPTIONS",
  "MUHURTHAM DATES",
  "GARDEN PAVILIONS",
  "CORPORATE CONFERENCES",
  "MORNING & EVENING SESSIONS",
  "FULL-DAY BOOKINGS",
];

const MUHURTHAM_DATES = [
  { date: "Jan 18, 2027", day: "Monday", muhurtham: "Valarpirai Muhurtham", window: "6:00 AM – 7:30 AM" },
  { date: "Jan 24, 2027", day: "Sunday", muhurtham: "Shubha Muhurtham", window: "7:30 AM – 9:00 AM" },
  { date: "Feb 04, 2027", day: "Thursday", muhurtham: "Auspicious Thai Date", window: "6:15 AM – 7:45 AM" },
  { date: "Feb 14, 2027", day: "Sunday", muhurtham: "Valarpirai Muhurtham", window: "9:00 AM – 10:30 AM" },
  { date: "Mar 07, 2027", day: "Sunday", muhurtham: "Masi Subha Muhurtham", window: "6:00 AM – 7:30 AM" },
  { date: "Mar 19, 2027", day: "Friday", muhurtham: "Panguni Muhurtham", window: "7:45 AM – 9:15 AM" },
];

const HALL_BOOKING_STEPS = [
  {
    step: "01",
    subtitle: "Discover & Compare",
    title: "Select Venue & Capacity",
    description:
      "Compare air-conditioned kalyana mandapams, garden lawns, and corporate halls across seating capacity, dining halls, and included amenities.",
    icon: Building2,
  },
  {
    step: "02",
    subtitle: "Real-Time Slot Check",
    title: "Pick Date & Session",
    description:
      "Check live calendar availability for Full Day, Morning Session, or Evening Gala slots without worrying about double-booked wedding dates.",
    icon: CalendarDays,
  },
  {
    step: "03",
    subtitle: "Instant Reference",
    title: "Confirm & Plan Your Event",
    description:
      "Lock your hall reservation with expected guest count, event type, and custom setup notes—tracked cleanly under My Bookings.",
    icon: CheckCircle2,
  },
];

const VENUE_STANDARDS = [
  {
    icon: UtensilsCrossed,
    title: "Dedicated Dining & Prep Kitchen",
    text: "Separate banquet dining zones and catering prep kitchens built for large family feasts.",
  },
  {
    icon: Car,
    title: "Valet & Guest Parking",
    text: "Spacious parking bays and backup power generators for uninterrupted celebrations.",
  },
  {
    icon: Users,
    title: "220 to 450+ Guest Capacity",
    text: "Pillarless main halls, green rooms, and flexible seating configurations.",
  },
];

export default function HallShowcase({ onBrowseClick }) {
  const [revealed, setRevealed] = useState(false);
  const [stepsRef, stepsVisible] = useInView();
  const [toolsRef, toolsVisible] = useInView();
  const [perksRef, perksVisible] = useInView();

  // Hallnect-inspired Budget Estimator state
  const [guests, setGuests] = useState(250);
  const [hallTierCost, setHallTierCost] = useState(950);
  const [plateCost, setPlateCost] = useState(12);
  const [decorCost, setDecorCost] = useState(350);

  useEffect(() => {
    const id = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const estimatedBudget = useMemo(() => {
    const catering = Number(guests) * Number(plateCost);
    const total = Number(hallTierCost) + catering + Number(decorCost);
    return { catering, total };
  }, [guests, hallTierCost, plateCost, decorCost]);

  return (
    <div className="barber-exp-wrap">
      {/* Cinematic Tamil Nadu Event & Mandapam Hero */}
      <section className={`barber-hero ${revealed ? "is-revealed" : ""}`}>
        <div
          className="barber-hero-bg"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=85)",
          }}
        />
        <div className="barber-hero-overlay" />

        <div className="container barber-hero-inner">
          <div className="barber-hero-copy">
            <span className="barber-kicker">MetroBook Event &amp; Mandapam Collection</span>
            <h1 className="barber-hero-title">
              Wedding, Party &amp; Function Halls across Tamil Nadu.
            </h1>
            <p className="barber-hero-subtitle">
              Discover air-conditioned kalyana mandapams, sunlit garden pavilions, and conference
              auditoriums. Check auspicious Muhurtham dates, estimate your event budget, and lock
              your hall slot online.
            </p>

            <div className="barber-hero-actions">
              <button type="button" className="btn btn-primary" onClick={onBrowseClick}>
                Browse Available Halls
                <ArrowDown size={15} />
              </button>
              <a href="#hall-planner" className="btn btn-secondary">
                Muhurtham &amp; Budget Tools
              </a>
            </div>
          </div>

          <div className="barber-hero-badge-card">
            <div className="barber-badge-stat">
              <strong>220 – 450+ Guests</strong>
              <span>Mandapams &amp; Banquet Halls</span>
            </div>
            <div className="barber-badge-divider" />
            <div className="barber-badge-stat">
              <strong>3 Flexible Sessions</strong>
              <span>Morning · Evening · Full Day</span>
            </div>
            <div className="barber-badge-divider" />
            <div className="barber-badge-stat">
              <strong>Verified Venues</strong>
              <span>Live Date Conflict Protection</span>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Animated Marquee */}
      <div className="barber-marquee" aria-hidden="true">
        <div className="barber-marquee-track">
          {[...HALL_MARQUEE, ...HALL_MARQUEE].map((text, idx) => (
            <span key={`${text}-${idx}`} className="barber-marquee-item">
              {text}
              <span className="barber-marquee-dot">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3-Step Hall Booking Flow */}
      <section ref={stepsRef} className="container barber-ritual-section">
        <div className="section-header-row" style={{ marginBottom: 34 }}>
          <div>
            <span className="section-kicker">How Hall Booking Works</span>
            <h2 className="section-heading">Plan your celebration without guesswork.</h2>
          </div>
          <p className="section-lead">
            Inspired by modern regional venue marketplaces—transparent capacity, live session checks,
            and direct reservation confirmation.
          </p>
        </div>

        <div className={`barber-ritual-grid anim-group ${stepsVisible ? "is-visible" : ""}`}>
          {HALL_BOOKING_STEPS.map((item, idx) => {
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

      {/* Hallnect-inspired Muhurtham Dates + Budget Calculator */}
      <section id="hall-planner" ref={toolsRef} className="hall-tools-band">
        <div className={`container hall-tools-grid anim-group ${toolsVisible ? "is-visible" : ""}`}>
          <TiltCard className="panel-card" delayMs={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span className="detail-icon-wrap">
                <Sparkles size={16} />
              </span>
              <div>
                <h3 style={{ margin: 0 }}>Upcoming Muhurtham Dates</h3>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                  Popular auspicious Tamil wedding &amp; ceremony windows
                </span>
              </div>
            </div>

            <div className="muhurtham-grid">
              {MUHURTHAM_DATES.map((item, idx) => (
                <div
                  key={item.date}
                  className="muhurtham-card anim-card"
                  style={{ "--card-delay": `${idx * 65}ms` }}
                >
                  <div className="muhurtham-date">
                    <strong>{item.date}</strong>
                    <span>{item.day}</span>
                  </div>
                  <div className="muhurtham-label">{item.muhurtham}</div>
                  <div className="muhurtham-window">{item.window}</div>
                </div>
              ))}
            </div>
          </TiltCard>

          <TiltCard className="panel-card" delayMs={120}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span className="detail-icon-wrap">
                <Calculator size={16} />
              </span>
              <div>
                <h3 style={{ margin: 0 }}>Event Budget Estimator</h3>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                  Estimate venue rental, catering, and decor costs instantly
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="calc-hall-tier">
                Venue Package
              </label>
              <select
                id="calc-hall-tier"
                className="form-control"
                value={hallTierCost}
                onChange={(e) => setHallTierCost(Number(e.target.value))}
              >
                <option value={780}>Tech Park Conference Hall ($780 / event)</option>
                <option value={950}>Lotus Courtyard Lawn &amp; Hall ($950 / event)</option>
                <option value={1400}>Sri Lakshmi Grand Mandapam ($1,400 / event)</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="calc-guests">
                  Expected Guests: <strong>{guests}</strong>
                </label>
                <input
                  id="calc-guests"
                  type="range"
                  min={50}
                  max={450}
                  step={10}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  style={{ accentColor: "var(--luxury-gold)" }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="calc-plate">
                  Catering ($ / plate)
                </label>
                <input
                  id="calc-plate"
                  type="number"
                  min={5}
                  max={100}
                  className="form-control"
                  value={plateCost}
                  onChange={(e) => setPlateCost(Math.max(0, Number(e.target.value)))}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="calc-decor">
                Stage &amp; Floral Decor ($)
              </label>
              <input
                id="calc-decor"
                type="number"
                min={0}
                step={50}
                className="form-control"
                value={decorCost}
                onChange={(e) => setDecorCost(Math.max(0, Number(e.target.value)))}
              />
            </div>

            <div className="budget-summary-box">
              <div>
                <span>Venue: ${hallTierCost}</span>
                <span>Catering: ${estimatedBudget.catering}</span>
                <span>Decor: ${decorCost}</span>
              </div>
              <div className="budget-total">
                <span>Estimated Total</span>
                <strong>${estimatedBudget.total.toLocaleString()}</strong>
              </div>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Interactive 3D Banquet Pavilion Stage */}
      <section className="barber-studio-band">
        <div className="container barber-studio-grid">
          <div>
            <span className="section-kicker">Interactive 3D Banquet Pavilion</span>
            <h2 className="section-heading" style={{ marginBottom: 14 }}>
              Preview the stage &amp; seating layout in 3D.
            </h2>
            <p className="section-lead" style={{ marginBottom: 24 }}>
              Drag to orbit our 3D banquet pavilion model, then select a Function Hall below to check
              real-time dates and submit your reservation.
            </p>

            <div ref={perksRef} className={`barber-perks-list anim-group ${perksVisible ? "is-visible" : ""}`}>
              {VENUE_STANDARDS.map((perk, idx) => {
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
            <Venue3DViewer categorySlug="function-halls" height={360} label="Function Hall Pavilion" />
          </div>
        </div>
      </section>
    </div>
  );
}
