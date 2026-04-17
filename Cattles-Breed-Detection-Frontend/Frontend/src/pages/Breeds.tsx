import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import BreedCard from "@/components/BreedCard";
import BreedDetailsModal from "@/components/BreedDetailsModal";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const fetchBreeds = async () => {
  const res = await fetch(`${API_URL}/breeds`);
  if (!res.ok) throw new Error("Failed to fetch breeds");
  return res.json();
};

const Breeds = () => {
  const [selectedBreed, setSelectedBreed] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["breeds"],
    queryFn: fetchBreeds,
    staleTime: 1000 * 60 * 5,
  });

  const breedInfoMap = useMemo(() => data?.breed_info ?? {}, [data]);
  const breedList: string[] = useMemo(() => (data?.breeds ?? []).slice(0, 10), [data]);

  const selectedInfo = selectedBreed ? breedInfoMap[selectedBreed] : undefined;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-foreground">Breed Gallery</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Explore all supported cattle breeds with key characteristics and details.
          </p>
        </div>

        {isLoading && (
          <div className="text-center text-muted-foreground">Loading breeds…</div>
        )}
        {isError && (
          <div className="text-center text-destructive">Failed to load breeds.</div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {breedList.map((breed) => (
            <BreedCard
              key={breed}
              breed={breed}
              info={breedInfoMap[breed]}
              onSelect={setSelectedBreed}
            />
          ))}
        </div>

        <BreedDetailsModal
          open={Boolean(selectedBreed)}
          onClose={() => setSelectedBreed(null)}
          breed={selectedBreed ?? ""}
          info={selectedInfo}
        />
      </div>
    </div>
  );
};

export default Breeds;
