import { useEffect, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Server } from "lucide-react";
import "./index.css";

type HealthResponse = {
  status: string;
  service: string;
  version: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function checkBackend() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_URL}/health`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Backend returned HTTP ${response.status}`);
        }

        const data: HealthResponse = await response.json();
        setHealth(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setHealth(null);
        setError(
          err instanceof Error ? err.message : "Unable to connect to backend",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    checkBackend();

    return () => controller.abort();
  }, []);

  const isHealthy = health?.status === "healthy";

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={21} />
          </div>
          <span>DevTrace AI</span>
        </div>
        <span className="version">Developer Preview · v0.1.0</span>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          APPLICATION OBSERVABILITY
        </div>

        <h1>
          Understand failures.
          <br />
          <span>Fix them faster.</span>
        </h1>

        <p className="subtitle">
          Investigate application incidents, understand root causes, and
          validate fixes with AI-assisted developer workflows.
        </p>

        <div className="status-card">
          <div className="status-heading">
            <div className="status-icon">
              <Server size={20} />
            </div>
            <div>
              <h2>Backend connection</h2>
              <p>FastAPI service health check</p>
            </div>
          </div>

          <div className="status-result">
            {loading ? (
              <span className="status-pill pending">Checking...</span>
            ) : isHealthy ? (
              <span className="status-pill healthy">
                <CheckCircle2 size={15} /> Connected
              </span>
            ) : (
              <span className="status-pill failed">
                <AlertCircle size={15} /> Disconnected
              </span>
            )}
          </div>

          {health && (
            <div className="details">
              <div>
                <span>Service</span>
                <strong>{health.service}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{health.status}</strong>
              </div>
              <div>
                <span>Version</span>
                <strong>{health.version}</strong>
              </div>
            </div>
          )}

          {error && <p className="error-message">{error}</p>}
        </div>
      </section>

      <footer>
        <span>DevTrace AI</span>
        <span>Built for developers, by developers.</span>
      </footer>
    </main>
  );
}

export default App;
