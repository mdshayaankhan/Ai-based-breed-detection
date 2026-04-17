import { useState } from "react";
import heroImage from "@/assets/hero-cattle.png";
import ImageUpload from "@/components/ImageUpload";
import DetectionResults from "@/components/DetectionResults";
import { toast } from "sonner";
import { ScanSearch } from "lucide-react";

// Backend API configuration (overridden in production via VITE_API_URL)
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

interface BreedDetails {
  origin?: string;
  milk_yield?: string;
  color?: string;
  characteristics?: string;
  primary_use?: string;
  adaptability?: string;
  image?: string;
}

interface TopPrediction {
  breed: string;
  confidence: number;
}

interface DetectionResult {
  breed: string;
  confidence: number;
  details?: BreedDetails;
  top_predictions?: TopPrediction[];
}

const Index = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  const handleImageSelect = async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
    toast.success("Image uploaded successfully");
    
    // Call real API
    await detectBreed(file);
  };

  const detectBreed = async (file: File) => {
    setIsLoading(true);
    
    try {
      // Create form data
      const formData = new FormData();
      formData.append('image', file);
      
      // Call backend API
      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Failed to get prediction from server');
      }
      
      const data = await response.json();
      
      // Map API response to frontend format
      const detectionResult: DetectionResult = {
        breed: data.breed,
        confidence: data.confidence,
        details: data.details,
        top_predictions: data.top_predictions,
      };
      
      setResult(detectionResult);
      
      // Show success toast
      toast.success(`Detected: ${data.breed} (${data.confidence.toFixed(1)}% confidence)`);
      
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error('Failed to detect breed. Make sure the backend server is running on http://localhost:5000');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setResult(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-border bg-card shadow-xl overflow-hidden">
            <div className="relative">
              <img
                src={heroImage}
                alt="Cattle hero"
                className="h-72 w-full object-cover brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/20 to-black/60" />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <h1 className="text-4xl font-bold text-white drop-shadow-lg md:text-5xl">
                  Detect Breeds with BreedScan.ai
                </h1>
                <p className="mt-4 max-w-2xl text-lg text-white/90">
                  Upload or capture an image and get instant breed identification, with confidence scoring and historical tracking.
                </p>
              </div>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] p-8">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">Upload & Detect</h2>
                <p className="mt-2 text-muted-foreground">
                  Choose an image of the animal and let the AI predict its breed with high accuracy.
                </p>
                <div className="mt-6 rounded-3xl border border-border bg-background p-6 shadow-inner">
                  <ImageUpload
                    onImageSelect={handleImageSelect}
                    selectedImage={selectedImage}
                    onClear={handleClear}
                  />
                </div>
              </div>

              <div className="flex flex-col rounded-3xl border border-border bg-background p-6 shadow-inner h-full min-h-[400px]">
                {!result && !isLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 animate-fade-in">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                      <ScanSearch className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-semibold text-foreground">Detection Results</h2>
                    <p className="mt-4 text-muted-foreground max-w-sm">
                      View the top prediction, confidence, and breed details each time you scan an image.
                    </p>
                  </div>
                ) : (
                  <div className="w-full flex-1 flex flex-col justify-center animate-fade-in">
                    <DetectionResults result={result} isLoading={isLoading} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
