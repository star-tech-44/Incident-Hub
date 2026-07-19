export const incidentStatuses = [
  "investigating",
  "identified",
  "monitoring",
  "resolved",
] as const;

export const incidentSeverities = [
  "critical",
  "high",
  "medium",
  "low",
] as const;

export type IncidentStatus = (typeof incidentStatuses)[number];
export type IncidentSeverity = (typeof incidentSeverities)[number];

export type Incident = {
  id: string;
  title: string;
  service: string;
  summary: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  commander: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
};

export type CreateIncidentInput = Pick<
  Incident,
  "title" | "service" | "summary" | "severity" | "commander"
>;

export type UpdateIncidentInput = Partial<
  Pick<
    Incident,
    "title" | "service" | "summary" | "severity" | "status" | "commander"
  >
>;

export type IncidentMetrics = {
  active: number;
  critical: number;
  resolvedToday: number;
  meanTimeToResolveMinutes: number;
};

export type IncidentDashboard = {
  incidents: Incident[];
  metrics: IncidentMetrics;
  generatedAt: string;
};
