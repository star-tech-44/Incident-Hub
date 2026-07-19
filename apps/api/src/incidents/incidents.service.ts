import type {
  Incident,
  IncidentDashboard,
  IncidentSeverity,
  IncidentStatus,
} from '@incident-hub/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';

@Injectable()
export class IncidentsService {
  private readonly incidents: Incident[] = createSeedIncidents();

  findAll(status?: IncidentStatus, severity?: IncidentSeverity): Incident[] {
    return this.incidents
      .filter(
        (incident) =>
          (!status || incident.status === status) &&
          (!severity || incident.severity === severity),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((incident) => ({ ...incident }));
  }

  findOne(id: string): Incident {
    return { ...this.findEntity(id) };
  }

  create(input: CreateIncidentDto): Incident {
    const now = new Date().toISOString();
    const incident: Incident = {
      id: randomUUID(),
      ...input,
      status: 'investigating',
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
    };
    this.incidents.push(incident);
    return { ...incident };
  }

  update(id: string, input: UpdateIncidentDto): Incident {
    const incident = this.findEntity(id);
    const wasResolved = incident.status === 'resolved';
    Object.assign(incident, input, { updatedAt: new Date().toISOString() });

    if (!wasResolved && incident.status === 'resolved') {
      incident.resolvedAt = incident.updatedAt;
    } else if (wasResolved && incident.status !== 'resolved') {
      incident.resolvedAt = null;
    }
    return { ...incident };
  }

  remove(id: string): void {
    const index = this.incidents.findIndex((incident) => incident.id === id);
    if (index === -1)
      throw new NotFoundException(`Incident ${id} was not found`);
    this.incidents.splice(index, 1);
  }

  dashboard(): IncidentDashboard {
    const today = new Date().toISOString().slice(0, 10);
    const resolved = this.incidents.filter(
      (incident) => incident.resolvedAt !== null,
    );
    const resolutionMinutes = resolved.map(
      (incident) =>
        (Date.parse(incident.resolvedAt!) - Date.parse(incident.createdAt)) /
        60_000,
    );

    return {
      incidents: this.findAll(),
      metrics: {
        active: this.incidents.filter(
          (incident) => incident.status !== 'resolved',
        ).length,
        critical: this.incidents.filter(
          (incident) =>
            incident.severity === 'critical' && incident.status !== 'resolved',
        ).length,
        resolvedToday: resolved.filter((incident) =>
          incident.resolvedAt!.startsWith(today),
        ).length,
        meanTimeToResolveMinutes:
          resolutionMinutes.length === 0
            ? 0
            : Math.round(
                resolutionMinutes.reduce((sum, value) => sum + value, 0) /
                  resolutionMinutes.length,
              ),
      },
      generatedAt: new Date().toISOString(),
    };
  }

  private findEntity(id: string): Incident {
    const incident = this.incidents.find((item) => item.id === id);
    if (!incident) throw new NotFoundException(`Incident ${id} was not found`);
    return incident;
  }
}

function createSeedIncidents(): Incident[] {
  const now = Date.now();
  const minutesAgo = (minutes: number) =>
    new Date(now - minutes * 60_000).toISOString();

  return [
    {
      id: randomUUID(),
      title: 'Checkout latency elevated',
      service: 'checkout-api',
      summary: 'P95 latency is above the 800ms SLO in EU and US-East.',
      severity: 'critical',
      status: 'investigating',
      commander: 'maya@example.com',
      createdAt: minutesAgo(38),
      updatedAt: minutesAgo(4),
      resolvedAt: null,
    },
    {
      id: randomUUID(),
      title: 'Delayed webhook delivery',
      service: 'event-router',
      summary:
        'The delivery queue is draining after a worker autoscaling issue.',
      severity: 'high',
      status: 'monitoring',
      commander: 'leo@example.com',
      createdAt: minutesAgo(124),
      updatedAt: minutesAgo(12),
      resolvedAt: null,
    },
    {
      id: randomUUID(),
      title: 'Search indexing backlog',
      service: 'search-indexer',
      summary: 'Indexing lag peaked at 19 minutes and has returned to normal.',
      severity: 'medium',
      status: 'resolved',
      commander: 'nora@example.com',
      createdAt: minutesAgo(310),
      updatedAt: minutesAgo(85),
      resolvedAt: minutesAgo(85),
    },
  ];
}
