import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Hotel,
  Mail,
  MapPin,
  Phone,
  Scissors,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import TiltCard from "../components/TiltCard";
import { useInView } from "../hooks/useInView";

const PILLARS = [
  {
    id: "function-halls",
    title: "Function Hall Booking",
    cta: "Book Hall",
    to: "/explore/function-halls",
    orientation: "left",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85",
    delay: "0.06s",
  },
  {
    id: "hotels",
    title: "Hotel Booking",
    cta: "Book Hotel",
    to: "/explore/hotels",
    orientation: "right",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85",
    delay: "0.28s",
  },
  {
    id: "barber-shop",
    title: "Barber Shop Booking",
    cta: "Book Barber",
    to: "/explore/barber-shop",
    orientation: "left",
    image:
      "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=85",
    delay: "0.50s",
  },
];

const SERVICE_DETAILS = [
  {
    number: "01",
    slug: "function-halls",
    icon: Building2,
    title: "Function Hall Booking",
    summary:
      "Air-conditioned marriage mandapams, garden reception lawns, and corporate auditoriums ready for milestone gatherings.",
    highlights: [
      "Full-day, morning session, or evening gala packages",
      "High-capacity seating from 220 to 450+ guests",
      "Event-type customization & setup request notes",
    ],
    cta: "View Function Halls",
  },
  {
    number: "02",
    slug: "hotels",
    icon: Hotel,
    title: "Hotel Booking",
    summary:
      "Curated city suites, business rooms, and coastal family stays designed for short trips and weekend getaways.",
    highlights: [
      "Flexible check-in & check-out date availability",
      "Automatic night count & total stay calculation",
      "Guest capacity & included amenities at a glance",
    ],
    cta: "View Hotel Rooms",
  },
  {
    number: "03",
    slug: "barber-shop",
    icon: Scissors,
    title: "Barber Shop Booking",
    summary:
      "Precision haircuts, straight-razor shaves, beard styling, and full grooming sessions with dedicated chair scheduling.",
    highlights: [
      "Live appointment slot selection (09:30 AM – 07:30 PM)",
      "Transparent session duration & upfront pricing",
      "Automatic double-booking prevention per time slot",
    ],
    cta: "View Barber Services",
  },
];

export default function HomePage() {
  const [servicesRef, servicesVisible] = useInView();
  const [aboutRef, aboutVisible] = useInView();
  const [contactRef, contactVisible] = useInView();

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    topic: "General Inquiry",
    message: "",
  });
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setContactForm({ name: "", email: "", topic: "General Inquiry", message: "" });
  };

  return (
    <div>
      {/* 1. Full-Screen 3-Pillar 3D Hero */}
      <section id="top" className="pillars-viewport" aria-label="Featured booking categories">
        <div className="pillars-ambient-glow" aria-hidden="true" />

        <div className="pillars-stage">
          {PILLARS.map((pillar) => (
            <Link
              key={pillar.id}
              to={pillar.to}
              className="pillar-column"
              style={{ "--rise-delay": pillar.delay }}
            >
              <div className={`pillar-3d-wrap pillar-orient-${pillar.orientation}`}>
                <div className="pillar-card-3d">
                  <div
                    className="pillar-bg"
                    style={{ backgroundImage: `url(${pillar.image})` }}
                  />
                  <div className="pillar-glass-sheen" aria-hidden="true" />
                  <div className="pillar-bottom-mist" aria-hidden="true" />
                </div>
              </div>

              <div className="pillar-footer-overlay">
                <span className="pillar-cta-btn">
                  {pillar.cta}
                  <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Services Details Section */}
      <section id="services-overview" className="landing-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-kicker">Our Services</span>
              <h2 className="section-heading">Three dedicated booking experiences, one platform.</h2>
            </div>
            <p className="section-lead">
              Every service category is tailored to how it is actually booked—from hourly barber
              chairs to multi-night hotel stays and full-day event halls.
            </p>
          </div>

          <div
            ref={servicesRef}
            className={`service-details-grid anim-group ${servicesVisible ? "is-visible" : ""}`}
          >
            {SERVICE_DETAILS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <TiltCard key={item.slug} className="detail-pillar-box" delayMs={idx * 110}>
                  <div className="detail-pillar-top">
                    <span className="detail-number">{item.number}</span>
                    <span className="detail-icon-wrap">
                      <Icon size={18} />
                    </span>
                  </div>

                  <h3 className="detail-pillar-title">{item.title}</h3>
                  <p className="detail-pillar-desc">{item.summary}</p>

                  <ul className="detail-checklist">
                    {item.highlights.map((point) => (
                      <li key={point}>
                        <Check size={14} color="var(--accent)" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to={`/explore/${item.slug}`} className="detail-link">
                    {item.cta}
                    <ArrowRight size={14} />
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. About Us Section */}
      <section id="about" className="landing-section landing-section-alt">
        <div className="container about-grid">
          <div>
            <span className="section-kicker">About Us</span>
            <h2 className="section-heading">
              Built to make everyday appointments and milestone venues effortless to reserve.
            </h2>
            <p className="about-copy">
              MetroBook brings trusted local barber studios, hospitality suites, and event halls
              into one unified system. Instead of juggling phone calls or spreadsheets, customers
              see live database availability, exact pricing, and instant booking confirmations.
            </p>
            <p className="about-copy">
              For venue owners and administrators, our built-in management dashboard provides full
              control to add or update listings, adjust capacities, and approve or manage customer
              bookings in real time.
            </p>

            <div className="about-actions">
              <Link to="/explore" className="btn btn-primary">
                Explore All Services
              </Link>
              <Link to="/register" className="btn btn-secondary">
                Create Account
              </Link>
            </div>
          </div>

          <div
            ref={aboutRef}
            className={`about-pillars-stack anim-group ${aboutVisible ? "is-visible" : ""}`}
          >
            <TiltCard className="about-feature-row" delayMs={0}>
              <div className="about-feature-icon">
                <Clock size={18} />
              </div>
              <div>
                <h4>Real-Time Conflict Protection</h4>
                <p>
                  Booked barber slots, overlapping hotel dates, and reserved hall packages are
                  automatically blocked so every confirmation is guaranteed.
                </p>
              </div>
            </TiltCard>

            <TiltCard className="about-feature-row" delayMs={110}>
              <div className="about-feature-icon">
                <CalendarCheck2 size={18} />
              </div>
              <div>
                <h4>Transparent Booking History</h4>
                <p>
                  Customers receive a unique reference code for every reservation and can track
                  status updates or cancel anytime from My Bookings.
                </p>
              </div>
            </TiltCard>

            <TiltCard className="about-feature-row" delayMs={220}>
              <div className="about-feature-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h4>Unified Admin Control</h4>
                <p>
                  Administrators manage services, pricing, availability status, and customer
                  approvals cleanly from a single dashboard.
                </p>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* 4. Contact Section */}
      <section id="contact" className="landing-section">
        <div className="container">
          <div className="section-header-row" style={{ marginBottom: 28 }}>
            <div>
              <span className="section-kicker">Contact</span>
              <h2 className="section-heading">Get in touch with our team.</h2>
            </div>
            <p className="section-lead">
              Have a question about an upcoming reservation or want to list your venue on MetroBook?
              Send us a message directly.
            </p>
          </div>

          <div
            ref={contactRef}
            className={`contact-split anim-group ${contactVisible ? "is-visible" : ""}`}
          >
            <TiltCard className="panel-card contact-info-panel" delayMs={0}>
              <div>
                <h3 style={{ marginTop: 0, marginBottom: 8 }}>Direct Support</h3>
                <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem", margin: 0 }}>
                  Our booking support desk responds to customer and venue inquiries daily.
                </p>
              </div>

              <div className="contact-meta-list">
                <div className="contact-meta-item">
                  <Mail size={16} color="var(--accent)" />
                  <div>
                    <div className="contact-meta-label">Email</div>
                    <div>support@metrobook.local</div>
                  </div>
                </div>

                <div className="contact-meta-item">
                  <Phone size={16} color="var(--accent)" />
                  <div>
                    <div className="contact-meta-label">Phone</div>
                    <div>+91 98765 00001</div>
                  </div>
                </div>

                <div className="contact-meta-item">
                  <MapPin size={16} color="var(--accent)" />
                  <div>
                    <div className="contact-meta-label">Office</div>
                    <div>42 Cedar Street, Anna Nagar, Chennai</div>
                  </div>
                </div>

                <div className="contact-meta-item">
                  <Clock size={16} color="var(--accent)" />
                  <div>
                    <div className="contact-meta-label">Hours</div>
                    <div>Mon – Sun · 8:00 AM – 9:00 PM</div>
                  </div>
                </div>
              </div>
            </TiltCard>

            <TiltCard className="panel-card" delayMs={120}>
              <h3 style={{ marginTop: 0, marginBottom: 16 }}>Send an Inquiry</h3>

              {contactSent && (
                <div className="alert alert-success" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={16} />
                  <span>Thank you. Your message has been received and our team will reply shortly.</span>
                </div>
              )}

              <form onSubmit={handleContactSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="home-contact-name">
                      Full Name
                    </label>
                    <input
                      id="home-contact-name"
                      type="text"
                      className="form-control"
                      placeholder="Your name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="home-contact-email">
                      Email Address
                    </label>
                    <input
                      id="home-contact-email"
                      type="email"
                      className="form-control"
                      placeholder="you@example.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="home-contact-topic">
                    Subject
                  </label>
                  <select
                    id="home-contact-topic"
                    className="form-control"
                    value={contactForm.topic}
                    onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Booking Support">Booking Support</option>
                    <option value="Partner Venue">Partner a Barber Shop, Hotel, or Hall</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="home-contact-msg">
                    Message
                  </label>
                  <textarea
                    id="home-contact-msg"
                    rows={4}
                    className="form-control"
                    placeholder="How can we help?"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Send Message
                </button>
              </form>
            </TiltCard>
          </div>
        </div>
      </section>
    </div>
  );
}
