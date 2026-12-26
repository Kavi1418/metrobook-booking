import { Building2, Hotel, Scissors, Tag } from "lucide-react";

const CATEGORY_ICONS = {
  "barber-shop": Scissors,
  hotels: Hotel,
  "function-halls": Building2,
};

export function CategoryIcon({ slug, size = 14 }) {
  const Icon = CATEGORY_ICONS[slug] || Tag;
  return <Icon size={size} />;
}

export function CategoryBadge({ slug, name }) {
  return (
    <span className="category-tag">
      <CategoryIcon slug={slug} size={13} />
      {name}
    </span>
  );
}
