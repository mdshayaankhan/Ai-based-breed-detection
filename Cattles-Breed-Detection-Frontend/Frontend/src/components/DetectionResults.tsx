import { CheckCircle } from "lucide-react";

interface BreedDetail {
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
  details?: BreedDetail;
  top_predictions?: TopPrediction[];
}

interface DetectionResultsProps {
  result: DetectionResult | null;
  isLoading: boolean;
}

const DetectionResults = ({ result, isLoading }: DetectionResultsProps) => {
  if (isLoading) {
    return (
      <div className="w-full max-w-2xl mx-auto animate-scale-in">
        <div className="bg-gradient-card rounded-xl p-8 shadow-elegant">
          <div className="flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-lg font-medium text-foreground">Analyzing image...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="w-full max-w-2xl mx-auto animate-scale-in">
      <div className="bg-gradient-card rounded-xl p-8 shadow-elegant border-2 border-primary">
        <div className="flex flex-col items-center gap-3 mb-6 text-center">
          <div className="p-2 rounded-full bg-primary/10">
            <CheckCircle className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Detection Results</h2>
        </div>

        <div className="flex flex-col gap-8">
          {/* Main Prediction Section */}
          <div className="text-center bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">Detected Breed</p>
            <p className="text-4xl sm:text-5xl font-extrabold text-primary mb-6 tracking-tight line-clamp-2 leading-tight">
              {result.breed}
            </p>

            <div className="max-w-xs mx-auto">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-medium text-muted-foreground">Confidence Score</span>
                <span className="text-2xl font-bold text-foreground">
                  {result.confidence.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-secondary rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out rounded-full"
                  style={{ width: `${Math.min(result.confidence, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Breed Information</h4>
            <div className="bg-card rounded-2xl border border-border shadow-sm divide-y divide-border">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <span className="text-xs font-semibold text-muted-foreground uppercase w-32 shrink-0 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  Origin
                </span>
                <span className="text-sm font-medium text-foreground leading-snug">{result.details?.origin ?? "—"}</span>
              </div>
              
              <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <span className="text-xs font-semibold text-muted-foreground uppercase w-32 shrink-0 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7 6.74 7 3c0 3.74-2.29 4.92-3.29 5.85S2 11.09 2 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 1 14 8c2 2.5 2 4.9 0 6.4-.41.31-1.07.6-1.56.76"/><path d="M18.3 5.7c1.5 2.1 2.8 4.6 2.5 7.6-.2 1.9-1.2 3.6-2.6 4.7"/></svg>
                  Milk Yield
                </span>
                <span className="text-sm font-medium text-foreground leading-snug">{result.details?.milk_yield ?? "—"}</span>
              </div>

              <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <span className="text-xs font-semibold text-muted-foreground uppercase w-32 shrink-0 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                  Primary Use
                </span>
                <span className="text-sm font-medium text-foreground leading-snug">{result.details?.primary_use ?? "—"}</span>
              </div>

              <div className="p-4 flex flex-col gap-3">
                <span className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                  Characteristics
                </span>
                <p className="text-sm text-foreground leading-relaxed pl-6 border-l-2 border-primary/20 ml-2">
                  {result.details?.characteristics ?? "No additional characteristics listed."}
                </p>
              </div>
            </div>
            
            {result.top_predictions && result.top_predictions.length > 1 && (
              <div className="mt-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1 mb-3">Alternative Matches</h4>
                <div className="flex flex-col gap-2">
                  {result.top_predictions.slice(1).map((prediction) => (
                    <div key={prediction.breed} className="flex justify-between items-center p-3 rounded-xl bg-secondary/40 border border-transparent hover:border-border transition-colors">
                      <span className="text-sm font-medium text-foreground">{prediction.breed}</span>
                      <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded text-xs">{prediction.confidence.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetectionResults;
