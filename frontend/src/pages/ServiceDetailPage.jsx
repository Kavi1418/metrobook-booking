import { ArrowLeft, Box, Check, Clock, Image as ImageIcon, MapPin, Star, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { CategoryBadge } from "../components/CategoryBadge";
import Venue3DViewer from "../components/Venue3DViewer";
import { useAuth } from "../context/AuthContext";

const BARBER_SLOTS = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:15 PM",
  "06:30 PM",
  "07:30 PM",
];

const HALL_SLOTS = [
  "Full Day (9:00 AM - 10:00 PM)",
  "Morning Session (8:00 AM - 2:00 PM)",
  "Evening Gala (4:00 PM - 11:00 PM)",
];

function todayISO(offsetDays = 0) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  return dt.toISOString().split("T")[0];
}

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [service, setService] = useState(null);
  const [availability, setAvailability] = useState({
    booked_slots: [],
    full_day_booked: false,
    booked_ranges: [],
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("3d");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [bookingDate, setBookingDate] = useState(todayISO(1));
  const [endDate, setEndDate] = useState(todayISO(3));
  const [timeSlot, setTimeSlot] = useState("");
  const [guests, setGuests] = useState(1);
  const [eventType, setEventType] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .getService(id)
      .then((data) => {
        setService(data);
        if (data.category_slug === "function-halls") {
          setTimeSlot(HALL_SLOTS[0]);
          setGuests(Math.min(100, data.capacity));
        } else if (data.category_slug === "hotels") {
          setGuests(Math.min(2, data.capacity));
        } else {
          setGuests(1);
        }
      })
      .catch((err) => setError(err.message || "Listing not found."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !bookingDate) return;
    api
      .getServiceAvailability(id, bookingDate)
      .then((data) => setAvailability(data))
      .catch(() => {});
  }, [id, bookingDate]);

  const hotelNights = useMemo(() => {
    if (!service || service.category_slug !== "hotels") return 1;
    const start = new Date(bookingDate);
    const end = new Date(endDate);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [service, bookingDate, endDate]);

  const estimatedTotal = useMemo(() => {
    if (!service) return 0;
    const base = Number(service.price || 0);
    if (service.category_slug === "hotels") {
      return base * (hotelNights || 1);
    }
    return base;
  }, [service, hotelNights]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: `/services/${id}` } });
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        service: service.id,
        booking_date: bookingDate,
        guests: Number(guests),
        event_type: eventType.trim(),
        special_requests: specialRequests.trim(),
      };

      if (service.category_slug === "hotels") {
        payload.end_date = endDate;
      } else {
        payload.time_slot = timeSlot;
      }

      const created = await api.createBooking(payload);
      navigate("/my-bookings", { state: { createdRef: created.reference_code } });
    } catch (err) {
      setError(err.message || "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "60px 24px" }}>
        Loading listing details...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container" style={{ padding: "60px 24px" }}>
        <div className="alert alert-error">{error || "Listing not found."}</div>
        <Link to="/explore" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to listings
        </Link>
      </div>
    );
  }

  const isBarber = service.category_slug === "barber-shop";
  const isHotel = service.category_slug === "hotels";
  const isHall = service.category_slug === "function-halls";

  return (
    <div className="container" style={{ paddingTop: 22 }}>
      <Link to="/explore" className="btn btn-secondary btn-sm">
        <ArrowLeft size={14} /> All Listings
      </Link>

      <div className="detail-layout">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div className="pill-tabs" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`pill-tab ${viewMode === "3d" ? "active" : ""}`}
                onClick={() => setViewMode("3d")}
              >
                <Box size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                3D Space Preview
              </button>
              <button
                type="button"
                className={`pill-tab ${viewMode === "photo" ? "active" : ""}`}
                onClick={() => setViewMode("photo")}
              >
                <ImageIcon size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                Photo
              </button>
            </div>
          </div>

          {viewMode === "3d" ? (
            <Venue3DViewer
              categorySlug={service.category_slug}
              height={380}
              label={service.title}
            />
          ) : (
            <img
              className="detail-hero-img"
              src={
                service.image_url ||
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80"
              }
              alt={service.title}
            />
          )}

          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <CategoryBadge slug={service.category_slug} name={service.category_name} />
              <span className="service-rating" style={{ fontSize: "0.9rem" }}>
                <Star size={14} fill="#C8A66A" color="#C8A66A" /> {Number(service.rating).toFixed(1)}
              </span>
            </div>

            <h1 className="page-title" style={{ marginTop: 10 }}>
              {service.title}
            </h1>
            {service.tagline && (
              <p style={{ color: "var(--ink-secondary)", fontSize: "0.98rem", marginTop: 4 }}>
                {service.tagline}
              </p>
            )}

            <div className="service-meta" style={{ marginTop: 12, fontSize: "0.9rem" }}>
              <span>
                <MapPin size={15} /> {service.location}
              </span>
              <span>
                <Users size={15} /> Capacity: {service.capacity}
              </span>
              <span>
                <Clock size={15} />{" "}
                {isHotel ? "Standard Check-in / Out" : `${service.duration_minutes} mins`}
              </span>
            </div>

            <div className="panel-card" style={{ marginTop: 20 }}>
              <h3 style={{ marginTop: 0, fontSize: "1.05rem" }}>Details</h3>
              <p style={{ color: "var(--ink-secondary)", marginBottom: 18, fontSize: "0.94rem" }}>
                {service.description}
              </p>

              {Array.isArray(service.amenities) && service.amenities.length > 0 && (
                <>
                  <h4 style={{ marginBottom: 10, fontSize: "0.92rem" }}>What&apos;s included</h4>
                  <div className="amenities-list">
                    {service.amenities.map((amenity) => (
                      <div key={amenity} className="amenity-item">
                        <Check size={15} color="var(--green)" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <aside className="panel-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              paddingBottom: 14,
              marginBottom: 18,
              borderBottom: "1px solid var(--border)",
            }}
          >
            <div>
              <strong style={{ fontSize: "1.55rem" }}>${Number(service.price).toFixed(0)}</strong>
              <span style={{ color: "var(--ink-muted)", marginLeft: 5, fontSize: "0.9rem" }}>
                {service.price_unit}
              </span>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isHotel ? (
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="checkin">
                    Check-in
                  </label>
                  <input
                    id="checkin"
                    type="date"
                    className="form-control"
                    min={todayISO(0)}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="checkout">
                    Check-out
                  </label>
                  <input
                    id="checkout"
                    type="date"
                    className="form-control"
                    min={bookingDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="booking-date">
                  {isHall ? "Event Date" : "Appointment Date"}
                </label>
                <input
                  id="booking-date"
                  type="date"
                  className="form-control"
                  min={todayISO(0)}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    if (isBarber) setTimeSlot("");
                  }}
                  required
                />
              </div>
            )}

            {isBarber && (
              <div className="form-group">
                <label className="form-label">Available Times</label>
                <div className="slot-grid">
                  {BARBER_SLOTS.map((slot) => {
                    const taken = availability.booked_slots?.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        className={`slot-btn ${timeSlot === slot ? "selected" : ""}`}
                        onClick={() => setTimeSlot(slot)}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isHall && (
              <div className="form-group">
                <label className="form-label" htmlFor="hall-slot">
                  Time Slot
                </label>
                <select
                  id="hall-slot"
                  className="form-control"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {HALL_SLOTS.map((slot) => {
                    const disabled =
                      availability.full_day_booked ||
                      availability.booked_slots?.includes(slot) ||
                      (slot.toLowerCase().includes("full day") &&
                        (availability.booked_slots?.length || 0) > 0);
                    return (
                      <option key={slot} value={slot} disabled={disabled}>
                        {slot} {disabled ? "(Booked)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {!isBarber && (
              <div className="form-group">
                <label className="form-label" htmlFor="guests">
                  {isHall ? `Estimated Guests (max ${service.capacity})` : `Guests (max ${service.capacity})`}
                </label>
                <input
                  id="guests"
                  type="number"
                  className="form-control"
                  min={1}
                  max={service.capacity}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  required
                />
              </div>
            )}

            {isHall && (
              <div className="form-group">
                <label className="form-label" htmlFor="event-type">
                  Event Type
                </label>
                <input
                  id="event-type"
                  type="text"
                  className="form-control"
                  placeholder="Wedding, Reception, Corporate Meet..."
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="requests">
                Notes (optional)
              </label>
              <textarea
                id="requests"
                rows={3}
                className="form-control"
                placeholder="Any specific requests or setup details..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </div>

            {isHotel && availability.booked_ranges?.length > 0 && (
              <div
                style={{
                  fontSize: "0.82rem",
                  color: "var(--ink-secondary)",
                  background: "var(--bg-subtle)",
                  padding: "10px 12px",
                  borderRadius: 6,
                  marginBottom: 14,
                  border: "1px solid var(--border)",
                }}
              >
                <strong>Unavailable Dates:</strong>{" "}
                {availability.booked_ranges
                  .slice(0, 4)
                  .map((r) => `${r.start} to ${r.end}`)
                  .join(", ")}
              </div>
            )}

            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 14,
                marginBottom: 16,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                {isHotel
                  ? `${hotelNights || 0} night(s) × $${Number(service.price).toFixed(0)}`
                  : "Total"}
              </span>
              <strong style={{ fontSize: "1.2rem" }}>${estimatedTotal.toFixed(2)}</strong>
            </div>

            {user ? (
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={submitting || (isBarber && !timeSlot) || (isHotel && hotelNights <= 0)}
              >
                {submitting ? "Submitting..." : "Confirm Booking"}
              </button>
            ) : (
              <Link
                to="/login"
                state={{ from: `/services/${id}` }}
                className="btn btn-primary"
                style={{ width: "100%" }}
              >
                Log in to Book
              </Link>
            )}
          </form>
        </aside>
      </div>
    </div>
  );
}
