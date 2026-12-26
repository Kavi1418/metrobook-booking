import { Calendar, CheckCircle2, MapPin, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api/client";
import { CategoryBadge } from "../components/CategoryBadge";
import TiltCard from "../components/TiltCard";

export default function MyBookingsPage() {
  const location = useLocation();
  const createdRef = location.state?.createdRef;

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadBookings = () => {
    setLoading(true);
    api
      .getBookings({ status: statusFilter })
      .then((data) => setBookings(data || []))
      .catch((err) => setError(err.message || "Could not load your bookings."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel reservation ${booking.reference_code}?`)) return;
    setBusyId(booking.id);
    setError("");
    try {
      await api.updateBookingStatus(booking.id, "cancelled");
      loadBookings();
    } catch (err) {
      setError(err.message || "Failed to cancel booking.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p style={{ color: "var(--ink-muted)", margin: 0, fontSize: "0.92rem" }}>
            View upcoming appointments, hotel reservations, and hall bookings.
          </p>
        </div>

        <Link to="/" className="btn btn-secondary">
          Browse Services
        </Link>
      </div>

      {createdRef && (
        <div className="alert alert-success" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CheckCircle2 size={17} />
          <span>
            Booking <strong>{createdRef}</strong> has been submitted.
          </span>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="pill-tabs">
        {["", "pending", "confirmed", "completed", "cancelled"].map((st) => (
          <button
            key={st || "all"}
            type="button"
            className={`pill-tab ${statusFilter === st ? "active" : ""}`}
            onClick={() => setStatusFilter(st)}
          >
            {st ? st.charAt(0).toUpperCase() + st.slice(1) : "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ marginTop: 0 }}>No bookings yet</h3>
          <p>Choose a barber shop, hotel, or function hall to make a reservation.</p>
          <Link to="/" className="btn btn-primary">
            Explore Listings
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {bookings.map((b, idx) => (
            <TiltCard
              key={b.id}
              className="panel-card card-enter"
              delayMs={idx * 70}
              style={{
                "--enter-delay": `${Math.min(idx, 6) * 80}ms`,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div style={{ flex: "1 1 360px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    {b.reference_code}
                  </span>
                  <CategoryBadge slug={b.category_slug} name={b.category_name} />
                  <span className={`status-badge status-${b.status}`}>{b.status}</span>
                </div>

                <h3 style={{ margin: "0 0 6px", fontSize: "1.06rem" }}>
                  <Link to={`/services/${b.service}`}>{b.service_title}</Link>
                </h3>

                <div className="service-meta" style={{ marginBottom: 4 }}>
                  <span>
                    <MapPin size={13} /> {b.service_location}
                  </span>
                  <span>
                    <Calendar size={13} />
                    {b.end_date
                      ? `${b.booking_date} → ${b.end_date} (${b.nights} nights)`
                      : `${b.booking_date} · ${b.time_slot}`}
                  </span>
                  <span>
                    <Users size={13} /> {b.guests} {b.guests === 1 ? "guest" : "guests"}
                  </span>
                </div>

                {b.special_requests && (
                  <p style={{ margin: "6px 0 0", fontSize: "0.85rem", color: "var(--ink-muted)" }}>
                    Note: {b.special_requests}
                  </p>
                )}
              </div>

              <div style={{ textAlign: "right", minWidth: 150 }}>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>Total</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 8 }}>
                  ${Number(b.total_price).toFixed(2)}
                </div>

                {(b.status === "pending" || b.status === "confirmed") && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={busyId === b.id}
                    onClick={() => handleCancel(b)}
                  >
                    {busyId === b.id ? "Cancelling..." : "Cancel Booking"}
                  </button>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
