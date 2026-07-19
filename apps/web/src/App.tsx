import {
  incidentSeverities,
  incidentStatuses,
  type CreateIncidentInput,
  type Incident,
  type IncidentDashboard,
  type IncidentSeverity,
  type IncidentStatus,
} from "@incident-hub/shared";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Plus,
  Radio,
  RefreshCw,
  Server,
  ShieldAlert,
} from "lucide-react";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import "./App.css";

const apiUrl = import.meta.env.VITE_API_URL ?? "/api";

const statusLabels: Record<IncidentStatus, string> = {
  investigating: "Investigating",
  identified: "Identified",
  monitoring: "Monitoring",
  resolved: "Resolved",
};

const severityLabels: Record<IncidentSeverity, string> = {
  critical: "SEV-1",
  high: "SEV-2",
  medium: "SEV-3",
  low: "SEV-4",
};

const emptyForm: CreateIncidentInput = {
  title: "",
  service: "",
  summary: "",
  severity: "high",
  commander: "",
};

function App() {
  const [dashboard, setDashboard] = useState<IncidentDashboard | null>(null);
  const [filter, setFilter] = useState<IncidentStatus | "all">("all");
  const [form, setForm] = useState<CreateIncidentInput>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const data = await request<IncidentDashboard>("/incidents/dashboard");
      setDashboard(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const visibleIncidents = useMemo(
    () =>
      dashboard?.incidents.filter(
        (incident) => filter === "all" || incident.status === filter,
      ) ?? [],
    [dashboard, filter],
  );

  const createIncident = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await request<Incident>("/incidents", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm(emptyForm);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (incident: Incident, status: IncidentStatus) => {
    try {
      await request<Incident>(`/incidents/${incident.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Radio size={18} />
          </span>
          <div>
            <strong>Incident Hub</strong>
            <span>Operations control</span>
          </div>
        </div>
        <div className="system-state">
          <span className="pulse" />
          API connected
        </div>
      </header>

      <section className="content">
        <div className="heading-row">
          <div>
            <p className="eyebrow">Live response workspace</p>
            <h1>Incident command</h1>
            <p className="subtitle">
              Coordinate response, monitor impact, and restore service.
            </p>
          </div>
          <button
            className="secondary-button"
            onClick={() => void loadDashboard()}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        <section className="metric-grid" aria-label="Incident metrics">
          <MetricCard
            icon={Activity}
            label="Active incidents"
            value={dashboard?.metrics.active ?? "—"}
            tone="violet"
          />
          <MetricCard
            icon={ShieldAlert}
            label="Critical"
            value={dashboard?.metrics.critical ?? "—"}
            tone="red"
          />
          <MetricCard
            icon={CheckCircle2}
            label="Resolved today"
            value={dashboard?.metrics.resolvedToday ?? "—"}
            tone="green"
          />
          <MetricCard
            icon={Clock3}
            label="Mean time to resolve"
            value={
              dashboard ? `${dashboard.metrics.meanTimeToResolveMinutes}m` : "—"
            }
            tone="blue"
          />
        </section>

        <div className="workspace-grid">
          <section className="panel incident-panel">
            <div className="panel-header">
              <div>
                <h2>Incident timeline</h2>
                <p>Current and recently resolved incidents</p>
              </div>
              <span className="incident-count">
                {visibleIncidents.length} shown
              </span>
            </div>

            <div className="filter-tabs" role="tablist">
              {(["all", ...incidentStatuses] as const).map((status) => (
                <button
                  key={status}
                  className={filter === status ? "active" : ""}
                  onClick={() => setFilter(status)}
                >
                  {status === "all" ? "All" : statusLabels[status]}
                </button>
              ))}
            </div>

            <div className="incident-list">
              {loading ? (
                <div className="empty-state">Loading incident timeline…</div>
              ) : visibleIncidents.length === 0 ? (
                <div className="empty-state">
                  No incidents match this filter.
                </div>
              ) : (
                visibleIncidents.map((incident) => (
                  <IncidentRow
                    key={incident.id}
                    incident={incident}
                    onStatusChange={changeStatus}
                  />
                ))
              )}
            </div>
          </section>

          <aside className="panel declare-panel">
            <div className="panel-header">
              <div>
                <h2>Declare incident</h2>
                <p>Open a coordinated response</p>
              </div>
              <Plus size={18} />
            </div>
            <form onSubmit={(event) => void createIncident(event)}>
              <Field
                label="Incident title"
                value={form.title}
                placeholder="Checkout latency elevated"
                onChange={(title) => setForm({ ...form, title })}
              />
              <Field
                label="Affected service"
                value={form.service}
                placeholder="checkout-api"
                onChange={(service) => setForm({ ...form, service })}
              />
              <Field
                label="Incident commander"
                type="email"
                value={form.commander}
                placeholder="oncall@example.com"
                onChange={(commander) => setForm({ ...form, commander })}
              />
              <label>
                <span>Severity</span>
                <select
                  value={form.severity}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      severity: event.target.value as IncidentSeverity,
                    })
                  }
                >
                  {incidentSeverities.map((severity) => (
                    <option key={severity} value={severity}>
                      {severityLabels[severity]} · {severity}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Impact summary</span>
                <textarea
                  required
                  maxLength={1000}
                  rows={4}
                  value={form.summary}
                  placeholder="Describe customer impact and current signals."
                  onChange={(event) =>
                    setForm({ ...form, summary: event.target.value })
                  }
                />
              </label>
              <button className="primary-button" disabled={saving}>
                <Plus size={16} />
                {saving ? "Declaring…" : "Declare incident"}
              </button>
            </form>
          </aside>
        </div>
      </section>
    </main>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Activity;
  label: string;
  value: string | number;
  tone: string;
}) {
  return (
    <article className="metric-card">
      <span className={`metric-icon ${tone}`}>
        <Icon size={18} />
      </span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function IncidentRow({
  incident,
  onStatusChange,
}: {
  incident: Incident;
  onStatusChange: (incident: Incident, status: IncidentStatus) => Promise<void>;
}) {
  return (
    <article className="incident-row">
      <div className={`severity-marker ${incident.severity}`} />
      <div className="incident-main">
        <div className="incident-title">
          <span className={`severity-badge ${incident.severity}`}>
            {severityLabels[incident.severity]}
          </span>
          <strong>{incident.title}</strong>
        </div>
        <p>{incident.summary}</p>
        <div className="incident-meta">
          <span>
            <Server size={13} />
            {incident.service}
          </span>
          <span>{formatTime(incident.createdAt)}</span>
          <span>{incident.commander}</span>
        </div>
      </div>
      <select
        className={`status-select ${incident.status}`}
        value={incident.status}
        aria-label={`Status for ${incident.title}`}
        onChange={(event) =>
          void onStatusChange(incident, event.target.value as IncidentStatus)
        }
      >
        {incidentStatuses.map((status) => (
          <option key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>
    </article>
  );
}

function Field({
  label,
  type = "text",
  value,
  placeholder,
  onChange,
}: {
  label: string;
  type?: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <input
        required
        type={type}
        value={value}
        maxLength={140}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : payload?.message;
    throw new Error(message ?? `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default App;
