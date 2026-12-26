import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: "General Inquiry", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", topic: "General Inquiry", message: "" });
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p style={{ color: "var(--ink-secondary)", margin: 0 }}>
            Questions about a reservation or listing a venue on MetroBook? Reach out below.
          </p>
        </div>
      </div>

      <div className="detail-layout" style={{ paddingTop: 8 }}>
        <div className="panel-card">
          <h3 style={{ marginTop: 0 }}>Send a Message</h3>
          {sent && (
            <div className="alert alert-success" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCircle2 size={16} />
              <span>Thanks for reaching out. Our booking support team will reply shortly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-topic">
                Topic
              </label>
              <select
                id="contact-topic"
                className="form-control"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              >
                <option value="General Inquiry">General Inquiry</option>
                <option value="Booking Support">Booking Support</option>
                <option value="List a Venue">List a Barber Shop, Hotel, or Hall</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-msg">
                Message
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                className="form-control"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Send Message
            </button>
          </form>
        </div>

        <div className="panel-card" style={{ display: "grid", gap: 18 }}>
          <h3 style={{ margin: 0 }}>Direct Contact</h3>
          <div className="amenity-item">
            <Mail size={16} color="var(--accent)" />
            <span>support@metrobook.local</span>
          </div>
          <div className="amenity-item">
            <Phone size={16} color="var(--accent)" />
            <span>+91 98765 00001</span>
          </div>
          <div className="amenity-item">
            <MapPin size={16} color="var(--accent)" />
            <span>42 Cedar Street, Anna Nagar, Chennai</span>
          </div>
        </div>
      </div>
    </div>
  );
}
