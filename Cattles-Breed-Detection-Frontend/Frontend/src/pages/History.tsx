import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const fetchHistory = async () => {
  const res = await fetch(`${API_URL}/history`);
  if (!res.ok) throw new Error("Failed to fetch history");
  return res.json();
};

const formatDate = (iso?: string) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const History = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["history"],
    queryFn: fetchHistory,
    staleTime: 1000 * 60 * 1,
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_URL}/history`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear history");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
      toast.success("History cleared successfully");
    },
    onError: () => {
      toast.error("Failed to clear history");
    },
  });

  const rows = useMemo(() => (data?.history ?? []).slice().reverse(), [data]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-bold text-foreground">Prediction History</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Review past image predictions with breed, confidence, and time.
            </p>
          </div>
          {rows.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to clear all history? This cannot be undone.")) {
                  clearHistoryMutation.mutate();
                }
              }}
              disabled={clearHistoryMutation.isPending}
              className="inline-flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {clearHistoryMutation.isPending ? "Clearing..." : "Clear History"}
            </button>
          )}
        </div>

        {isLoading && (
          <div className="text-center text-muted-foreground">Loading history…</div>
        )}
        {isError && (
          <div className="text-center text-destructive">Failed to load history.</div>
        )}

        {!isLoading && rows.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
            No prediction history yet. Perform a prediction to start tracking results.
          </div>
        )}

        {rows.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-sm font-semibold text-muted-foreground">Timestamp</th>
                  <th className="px-4 py-3 text-sm font-semibold text-muted-foreground">Image</th>
                  <th className="px-4 py-3 text-sm font-semibold text-muted-foreground">Breed</th>
                  <th className="px-4 py-3 text-sm font-semibold text-muted-foreground">Confidence</th>
                  <th className="px-4 py-3 text-sm font-semibold text-muted-foreground">Top Predictions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item: any, index: number) => (
                  <tr key={`${item.timestamp}-${index}`} className="border-t border-border">
                    <td className="px-4 py-3 text-sm text-foreground">{formatDate(item.timestamp)}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{item.image_filename || "-"}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{item.breed}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{item.confidence?.toFixed?.(2)}%</td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      {item.top_predictions?.map((p: any) => (
                        <span key={p.breed} className="mr-2 inline-flex rounded-full bg-primary/10 px-2 py-1 text-xs">
                          {p.breed} ({p.confidence?.toFixed?.(1)}%)
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
