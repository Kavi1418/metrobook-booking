import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { CategoryBadge } from "../components/CategoryBadge";
import TiltCard from "../components/TiltCard";

const EMPTY_SERVICE_FORM = {
  category: "",
  title: "",
  tagline: "",
  description: "",
  location: "",
  price: "",
  price_unit: "per session",
  capacity: 1,
  duration_minutes: 45,
  amenitiesText: "",
  image_url: "",
  rating: "4.8",
  is_active: true,
};

const DEFAULT_PRICE_UNIT_BY_SLUG = {
  "barber-shop": "per session",
  hotels: "per night",
  "function-halls": "per event",
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("services");
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceCatFilter, setServiceCatFilter] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [savingService, setSavingService] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, catsRes, servicesRes, bookingsRes] = await Promise.all([
        api.getAdminStats(),
        api.getCategories(),
        api.getServices({ include_inactive: "true" }, true),
        api.getBookings(),
      ]);
      setStats(statsRes);
      setCategories(catsRes || []);
      setServices(servicesRes || []);
      setBookings(bookingsRes || []);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateModal = () => {
    const firstCat = categories[0];
    setEditingService(null);
    setServiceForm({
      ...EMPTY_SERVICE_FORM,
      category: firstCat ? String(firstCat.id) : "",
      price_unit: firstCat ? DEFAULT_PRICE_UNIT_BY_SLUG[firstCat.slug] || "per session" : "per session",
    });
    setModalOpen(true);
  };

  const openEditModal = (svc) => {
    setEditingService(svc);
    setServiceForm({
      category: String(svc.category),
      title: svc.title || "",
      tagline: svc.tagline || "",
      description: svc.description || "",
      location: svc.location || "",
      price: String(svc.price || ""),
      price_unit: svc.price_unit || "per session",
      capacity: svc.capacity || 1,
      duration_minutes: svc.duration_minutes || 60,
      amenitiesText: Array.isArray(svc.amenities) ? svc.amenities.join(", ") : "",
      image_url: svc.image_url || "",
      rating: String(svc.rating || "4.8"),
      is_active: Boolean(svc.is_active),
    });
    setModalOpen(true);
  };

  const handleCategoryChangeInForm = (categoryId) => {
    const matched = categories.find((c) => String(c.id) === String(categoryId));
    setServiceForm((prev) => ({
      ...prev,
      category: categoryId,
      price_unit: matched ? DEFAULT_PRICE_UNIT_BY_SLUG[matched.slug] || prev.price_unit : prev.price_unit,
    }));
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSavingService(true);
    setError("");
    setNotice("");

    const payload = {
      category: Number(serviceForm.category),
      title: serviceForm.title.trim(),
      tagline: serviceForm.tagline.trim(),
      description: serviceForm.description.trim(),
      location: serviceForm.location.trim(),
      price: Number(serviceForm.price),
      price_unit: serviceForm.price_unit,
      capacity: Number(serviceForm.capacity),
      duration_minutes: Number(serviceForm.duration_minutes),
      amenities: serviceForm.amenitiesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      image_url: serviceForm.image_url.trim(),
      rating: Number(serviceForm.rating || 4.8),
      is_active: Boolean(serviceForm.is_active),
    };

    try {
      if (editingService) {
        await api.updateService(editingService.id, payload);
        setNotice(`Updated "${payload.title}".`);
      } else {
        await api.createService(payload);
        setNotice(`Added "${payload.title}".`);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to save service.");
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (svc) => {
    if (!window.confirm(`Delete "${svc.title}"? This will also remove associated bookings.`)) return;
    setError("");
    setNotice("");
    try {
      await api.deleteService(svc.id);
      setNotice(`Deleted "${svc.title}".`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Could not delete service.");
    }
  };

  const handleBookingStatusChange = async (bookingId, newStatus) => {
    setError("");
    setNotice("");
    try {
      await api.updateBookingStatus(bookingId, newStatus);
      setNotice(`Updated booking status to ${newStatus}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to update booking status.");
    }
  };

  const handleDeleteBooking = async (booking) => {
    if (!window.confirm(`Delete booking ${booking.reference_code}?`)) return;
    setError("");
    setNotice("");
    try {
      await api.deleteBooking(booking.id);
      setNotice(`Deleted booking ${booking.reference_code}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || "Failed to delete booking.");
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesCat = !serviceCatFilter || s.category_slug === serviceCatFilter;
    const q = serviceSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q) ||
      s.category_name.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = !bookingStatusFilter || b.status === bookingStatusFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      b.reference_code.toLowerCase().includes(q) ||
      b.service_title.toLowerCase().includes(q) ||
      b.user_name.toLowerCase().includes(q) ||
      b.user_email.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  return (
    <div className="container" style={{ paddingBottom: 60 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p style={{ color: "var(--ink-muted)", margin: 0, fontSize: "0.92rem" }}>
            Manage service listings and customer reservations.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={15} /> Add Service
        </button>
      </div>

      {stats && (
        <div className="stats-grid">
          <TiltCard className="stat-card card-enter" style={{ "--enter-delay": "0ms" }}>
            <div className="stat-label">Active Services</div>
            <div className="stat-value">
              {stats.active_services} <span style={{ fontSize: "0.88rem", color: "var(--ink-muted)", fontWeight: 500 }}>/ {stats.total_services}</span>
            </div>
          </TiltCard>
          <TiltCard className="stat-card card-enter" style={{ "--enter-delay": "80ms" }}>
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{stats.total_bookings}</div>
          </TiltCard>
          <TiltCard className="stat-card card-enter" style={{ "--enter-delay": "160ms" }}>
            <div className="stat-label">Pending Approval</div>
            <div className="stat-value">{stats.pending_bookings}</div>
          </TiltCard>
          <TiltCard className="stat-card card-enter" style={{ "--enter-delay": "240ms" }}>
            <div className="stat-label">Confirmed Revenue</div>
            <div className="stat-value">${Number(stats.confirmed_revenue || 0).toFixed(0)}</div>
          </TiltCard>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="pill-tabs">
        <button
          type="button"
          className={`pill-tab ${activeTab === "services" ? "active" : ""}`}
          onClick={() => setActiveTab("services")}
        >
          Services ({services.length})
        </button>
        <button
          type="button"
          className={`pill-tab ${activeTab === "bookings" ? "active" : ""}`}
          onClick={() => setActiveTab("bookings")}
        >
          Bookings ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading dashboard...</div>
      ) : activeTab === "services" ? (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 400 }}>
              <Search
                size={15}
                style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34 }}
                placeholder="Search services..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: "auto", minWidth: 180 }}
              value={serviceCatFilter}
              onChange={(e) => setServiceCatFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                      No services match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredServices.map((svc) => (
                    <tr key={svc.id}>
                      <td>
                        <strong>{svc.title}</strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                          {svc.tagline}
                        </div>
                      </td>
                      <td>
                        <CategoryBadge slug={svc.category_slug} name={svc.category_name} />
                      </td>
                      <td>{svc.location}</td>
                      <td>
                        <strong>${Number(svc.price).toFixed(0)}</strong>{" "}
                        <span style={{ color: "var(--ink-muted)", fontSize: "0.78rem" }}>
                          {svc.price_unit}
                        </span>
                      </td>
                      <td>{svc.capacity}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            svc.is_active ? "status-confirmed" : "status-cancelled"
                          }`}
                        >
                          {svc.is_active ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ marginRight: 6 }}
                          onClick={() => openEditModal(svc)}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteService(svc)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 400 }}>
              <Search
                size={15}
                style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34 }}
                placeholder="Search by ref, customer, or service..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: "auto", minWidth: 180 }}
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Schedule</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Delete</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.reference_code}</strong>
                      </td>
                      <td>
                        <div>{b.user_name}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                          {b.user_email}
                        </div>
                      </td>
                      <td>
                        <div>{b.service_title}</div>
                        <CategoryBadge slug={b.category_slug} name={b.category_name} />
                      </td>
                      <td>
                        {b.end_date
                          ? `${b.booking_date} → ${b.end_date}`
                          : `${b.booking_date} · ${b.time_slot}`}
                      </td>
                      <td>{b.guests}</td>
                      <td>
                        <strong>${Number(b.total_price).toFixed(2)}</strong>
                      </td>
                      <td>
                        <select
                          aria-label={`Status for ${b.reference_code}`}
                          className="form-control"
                          style={{ padding: "5px 9px", minWidth: 125 }}
                          value={b.status}
                          onChange={(e) => handleBookingStatusChange(b.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteBooking(b)}
                          aria-label={`Delete ${b.reference_code}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.2rem" }}>
                {editingService ? "Edit Service" : "Add Service"}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveService}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="svc-category">
                    Category
                  </label>
                  <select
                    id="svc-category"
                    className="form-control"
                    value={serviceForm.category}
                    onChange={(e) => handleCategoryChangeInForm(e.target.value)}
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="svc-location">
                    Location
                  </label>
                  <input
                    id="svc-location"
                    type="text"
                    className="form-control"
                    placeholder="Address or neighborhood"
                    value={serviceForm.location}
                    onChange={(e) => setServiceForm({ ...serviceForm, location: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="svc-title">
                  Service Title
                </label>
                <input
                  id="svc-title"
                  type="text"
                  className="form-control"
                  placeholder="Service or venue name"
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="svc-tagline">
                  Summary Line
                </label>
                <input
                  id="svc-tagline"
                  type="text"
                  className="form-control"
                  placeholder="Brief 1-line description"
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="svc-price">
                    Price ($)
                  </label>
                  <input
                    id="svc-price"
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control"
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="svc-unit">
                    Pricing Unit
                  </label>
                  <select
                    id="svc-unit"
                    className="form-control"
                    value={serviceForm.price_unit}
                    onChange={(e) => setServiceForm({ ...serviceForm, price_unit: e.target.value })}
                  >
                    <option value="per session">per session</option>
                    <option value="per night">per night</option>
                    <option value="per event">per event</option>
                    <option value="per hour">per hour</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="svc-capacity">
                    Max Guests / Capacity
                  </label>
                  <input
                    id="svc-capacity"
                    type="number"
                    min="1"
                    className="form-control"
                    value={serviceForm.capacity}
                    onChange={(e) => setServiceForm({ ...serviceForm, capacity: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="svc-duration">
                    Duration (minutes)
                  </label>
                  <input
                    id="svc-duration"
                    type="number"
                    min="15"
                    className="form-control"
                    value={serviceForm.duration_minutes}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, duration_minutes: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="svc-amenities">
                  Amenities (comma-separated)
                </label>
                <input
                  id="svc-amenities"
                  type="text"
                  className="form-control"
                  placeholder="Wi-Fi, Parking, AC, Stage"
                  value={serviceForm.amenitiesText}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, amenitiesText: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="svc-image">
                  Image URL (optional)
                </label>
                <input
                  id="svc-image"
                  type="url"
                  className="form-control"
                  placeholder="https://images.unsplash.com/..."
                  value={serviceForm.image_url}
                  onChange={(e) => setServiceForm({ ...serviceForm, image_url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="svc-desc">
                  Description
                </label>
                <textarea
                  id="svc-desc"
                  rows={3}
                  className="form-control"
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  required
                />
              </div>

              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 18,
                  fontWeight: 500,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={serviceForm.is_active}
                  onChange={(e) => setServiceForm({ ...serviceForm, is_active: e.target.checked })}
                />
                Visible on storefront
              </label>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingService}>
                  {savingService
                    ? "Saving..."
                    : editingService
                    ? "Save Changes"
                    : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
