import { ArrowLeft, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import BarberShowcase from "../components/BarberShowcase";
import { CategoryIcon } from "../components/CategoryBadge";
import HallShowcase from "../components/HallShowcase";
import ServiceCard from "../components/ServiceCard";

export default function CategoryServicesPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedCategory = slug || "";

  useEffect(() => {
    api
      .getCategories()
      .then((data) => setCategories(data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api
      .getServices({
        category: selectedCategory,
        search: searchQuery,
        ordering,
      })
      .then((data) => {
        if (active) setServices(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load services.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, searchQuery, ordering]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const totalCount = categories.reduce((acc, c) => acc + (c.service_count || 0), 0);
  const isBarberExperience = selectedCategory === "barber-shop";
  const isHallExperience = selectedCategory === "function-halls";
  const hasShowcaseHero = isBarberExperience || isHallExperience;

  const scrollToListings = () => {
    const target = document.getElementById("category-listings");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div>
      {isBarberExperience && <BarberShowcase onBookClick={scrollToListings} />}
      {isHallExperience && <HallShowcase onBrowseClick={scrollToListings} />}

      <div id="category-listings" className="container" style={{ paddingTop: hasShowcaseHero ? 52 : 28, paddingBottom: 60 }}>
        {!hasShowcaseHero && (
          <div style={{ marginBottom: 18 }}>
            <Link to="/" className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} /> Home
            </Link>
          </div>
        )}

        <div className="page-header" style={{ paddingTop: 4 }}>
          <div>
            <h1 className="page-title">
              {isBarberExperience
                ? "Select Your Barber Service"
                : isHallExperience
                ? "Available Function Halls"
                : activeCategoryObj
                ? activeCategoryObj.name
                : "All Services"}
            </h1>
            <p style={{ color: "var(--ink-secondary)", margin: 0, fontSize: "0.94rem" }}>
              {activeCategoryObj?.description ||
                "Live availability across Barber Shops, Hotels, and Function Halls."}
            </p>
          </div>

        <form className="search-bar" style={{ maxWidth: 440, width: "100%" }} onSubmit={handleSearchSubmit}>
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search venue or location..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === "") setSearchQuery("");
              }}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>
      </div>

      <div className="filter-bar">
        {selectedCategory ? (
          <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "var(--ink-secondary)", padding: "10px 0" }}>
            {activeCategoryObj?.name || "Category"} Listings ({services.length})
          </div>
        ) : (
          <div className="category-tabs">
            <button
              type="button"
              className={`tab-btn ${selectedCategory === "" ? "active" : ""}`}
              onClick={() => navigate("/explore")}
            >
              All <span className="tab-count">({totalCount || services.length})</span>
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`tab-btn ${selectedCategory === cat.slug ? "active" : ""}`}
                onClick={() => navigate(`/explore/${cat.slug}`)}
              >
                <CategoryIcon slug={cat.slug} size={14} />
                {cat.name}
                <span className="tab-count">({cat.service_count})</span>
              </button>
            ))}
          </div>
        )}

        <select
          className="form-control"
          style={{ width: "auto", minWidth: 180, marginBottom: 6 }}
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          aria-label="Sort services"
        >
          <option value="-created_at">Recommended</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="-rating">Highest Rated</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="empty-state">Loading available listings...</div>
        ) : services.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0 }}>No listings found</h3>
            <p>Try clearing your search or switching categories.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchInput("");
                setSearchQuery("");
              }}
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="services-grid">
            {services.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
