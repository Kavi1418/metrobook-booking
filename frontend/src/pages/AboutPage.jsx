import { Building2, CalendarCheck2, Hotel, Scissors } from "lucide-react";
import { Link } from "react-router-dom";
import TiltCard from "../components/TiltCard";

export default function AboutPage() {
  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">About MetroBook</h1>
          <p style={{ color: "var(--ink-secondary)", maxWidth: 640, margin: 0 }}>
            One unified reservation platform connecting local barber studios, hotels, and event
            function halls with live slot and date availability.
          </p>
        </div>
        <Link to="/explore" className="btn btn-primary">
          Browse Services
        </Link>
      </div>

      <div className="stats-grid anim-group is-visible" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", marginTop: 12 }}>
        <TiltCard className="panel-card" delayMs={0}>
          <Scissors size={20} color="var(--accent)" />
          <h3 style={{ margin: "12px 0 6px" }}>Barber Shop Booking</h3>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem", margin: 0 }}>
            Pick an appointment date and reserve open time slots directly without double-booking.
          </p>
        </TiltCard>

        <TiltCard className="panel-card" delayMs={100}>
          <Hotel size={20} color="var(--accent)" />
          <h3 style={{ margin: "12px 0 6px" }}>Hotel Booking</h3>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem", margin: 0 }}>
            Select check-in and check-out dates with automatic nightly pricing and availability
            verification.
          </p>
        </TiltCard>

        <TiltCard className="panel-card" delayMs={200}>
          <Building2 size={20} color="var(--accent)" />
          <h3 style={{ margin: "12px 0 6px" }}>Function Hall Booking</h3>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem", margin: 0 }}>
            Reserve full-day or session slots for weddings, receptions, and corporate events.
          </p>
        </TiltCard>
      </div>

      <TiltCard className="panel-card card-enter" delayMs={280} style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "flex-start" }}>
        <CalendarCheck2 size={22} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <h3 style={{ margin: "0 0 6px" }}>Built for Customers & Venue Administrators</h3>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.92rem", margin: 0 }}>
            Every listing and reservation is stored dynamically in our database. Customers can track
            and cancel bookings anytime, while administrators can add, update, or remove services and
            manage incoming reservations from the Admin Dashboard.
          </p>
        </div>
      </TiltCard>
    </div>
  );
}
