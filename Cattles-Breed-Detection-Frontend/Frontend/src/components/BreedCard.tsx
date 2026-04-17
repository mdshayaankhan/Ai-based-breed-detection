import { MouseEvent, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const PLACEHOLDER_SVG =
  "data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A//www.w3.org/2000/svg'%20width%3D'360'%20height%3D'240'%3E%3Crect%20width%3D'360'%20height%3D'240'%20fill%3D'%23f3f4f6'/%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20fill%3D'%23888888'%20font-family%3D'system-ui'%20font-size%3D'20'%3ENo%20Image%3C/text%3E%3C/svg%3E";

interface BreedCardProps {
  breed: string;
  info?: Record<string, any>;
  onSelect: (breed: string) => void;
}

const BreedCard = ({ breed, info, onSelect }: BreedCardProps) => {
  const defaultSrc = `${API_URL}/breed_image/${encodeURIComponent(breed)}`;
  const [src, setSrc] = useState(defaultSrc);

  useEffect(() => {
    setSrc(defaultSrc);
  }, [defaultSrc]);

  const description = info?.characteristics || "No description available.";

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    onSelect(breed);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group relative overflow-hidden rounded-xl border border-border bg-card text-left transition hover:-translate-y-1 hover:shadow-elegant"
    >
      <div className="relative h-40 w-full overflow-hidden">
        <img
          src={src}
          alt={breed}
          loading="lazy"
          onError={() => setSrc(PLACEHOLDER_SVG)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-foreground">{breed}</h3>
        <p className="mt-2 text-sm text-muted-foreground overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {description}
        </p>
      </div>
    </button>
  );
};

export default BreedCard;
