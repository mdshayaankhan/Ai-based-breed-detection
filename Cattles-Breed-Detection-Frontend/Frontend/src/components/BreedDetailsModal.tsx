import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const PLACEHOLDER_SVG =
  "data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A//www.w3.org/2000/svg'%20width%3D'720'%20height%3D'480'%3E%3Crect%20width%3D'720'%20height%3D'480'%20fill%3D'%23f3f4f6'/%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20fill%3D'%23888888'%20font-family%3D'system-ui'%20font-size%3D'24'%3ENo%20Image%3C/text%3E%3C/svg%3E";

interface BreedDetailsModalProps {
  open: boolean;
  onClose: () => void;
  breed: string;
  info?: Record<string, any>;
}

const BreedDetailsModal = ({ open, onClose, breed, info }: BreedDetailsModalProps) => {
  if (!open) return null;

  const defaultSrc = `${API_URL}/breed_image/${encodeURIComponent(breed)}`;
  const [src, setSrc] = useState(defaultSrc);

  useEffect(() => {
    setSrc(defaultSrc);
  }, [defaultSrc]);

  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,800px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-background p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-2xl font-semibold text-foreground">{breed}</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                Information about the breed and typical characteristics.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border overflow-hidden">
              <img
                src={src}
                alt={breed}
                onError={() => setSrc(PLACEHOLDER_SVG)}
                className="h-48 w-full object-cover"
              />
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-foreground">Origin</h4>
                <p className="mt-1 text-sm text-muted-foreground">{info?.origin ?? "Unknown"}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Milk Yield</h4>
                <p className="mt-1 text-sm text-muted-foreground">{info?.milk_yield ?? "Unknown"}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Primary Use</h4>
                <p className="mt-1 text-sm text-muted-foreground">{info?.primary_use ?? "Unknown"}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Characteristics</h4>
                <p className="mt-1 text-sm text-muted-foreground">{info?.characteristics ?? "No information available."}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Adaptability</h4>
                <p className="mt-1 text-sm text-muted-foreground">{info?.adaptability ?? "Unknown"}</p>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default BreedDetailsModal;
