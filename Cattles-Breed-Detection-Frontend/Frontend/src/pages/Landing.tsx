import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center rounded-full bg-primary/10 px-6 py-3 text-sm font-semibold text-primary">
            <span className="mr-2">New</span>
            <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
          </div>
          <h1 className="mt-10 text-4xl font-black tracking-tight text-foreground sm:text-6xl">
            BreedScan<span className="text-primary">.ai</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Discover cattle breed identities with a single photo. Our AI model recognizes the most common Indian and global breeds and gives you instant insights.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <button
              onClick={() => navigate("/detect")}
              className="inline-flex items-center justify-center rounded-full bg-primary px-10 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90"
            >
              Start Detection
            </button>
            <button
              onClick={() => navigate("/breeds")}
              className="inline-flex items-center justify-center rounded-full border border-primary/30 bg-background px-10 py-3 text-base font-semibold text-foreground shadow-sm transition hover:bg-primary/5"
            >
              Browse Breeds
            </button>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-elegant">
              <h3 className="text-xl font-semibold text-foreground">Professional Insights</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Each prediction includes confidence scores and key breed facts to help you make informed decisions.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-elegant">
              <h3 className="text-xl font-semibold text-foreground">Offline-Ready</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Works with your local dataset and does not depend on external image sources.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
