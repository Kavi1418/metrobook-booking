import { Clock, MapPin, Star, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CategoryBadge } from "./CategoryBadge";

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#F8F0E0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#4A1725" font-family="sans-serif" font-size="24">MetroBook Listing</text></svg>'
  );

export default function ServiceCard({ service, index = 0 }) {
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });
  const cardRef = useRef(null);

  const imgSrc = !imgError && service.image_url ? service.image_url : FALLBACK_SVG;

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 6.5).toFixed(2)),
      ry: Number((x * 6.5).toFixed(2)),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <article
      ref={cardRef}
      className="service-card card-3d card-enter"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        "--enter-delay": `${Math.min(index, 8) * 90}ms`,
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`
          : undefined,
      }}
    >
      <Link to={`/services/${service.id}`} className="service-media">
        <img
          src={imgSrc}
          alt={service.title}
          loading="lazy"
          onError={() => setImgError(true)}
        />
      </Link>

      <div className="service-body">
        <div className="service-top-meta">
          <CategoryBadge slug={service.category_slug} name={service.category_name} />
          <span className="service-rating">
            <Star size={13} fill="#C8A66A" color="#C8A66A" />
            {Number(service.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <h3 className="service-title">
          <Link to={`/services/${service.id}`}>{service.title}</Link>
        </h3>
        <p className="service-tagline">
          {service.tagline || service.description?.slice(0, 90)}
        </p>

        <div className="service-meta">
          <span>
            <MapPin size={13} />
            {service.location}
          </span>
          {service.category_slug === "barber-shop" ? (
            <span>
              <Clock size={13} />
              {service.duration_minutes} min
            </span>
          ) : (
            <span>
              <Users size={13} />
              Up to {service.capacity} {service.capacity === 1 ? "guest" : "guests"}
            </span>
          )}
        </div>

        <div className="service-footer">
          <div className="price-block">
            <strong>${Number(service.price).toFixed(0)}</strong>
            <span>{service.price_unit}</span>
          </div>

          <Link to={`/services/${service.id}`} className="btn btn-primary btn-sm">
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}
