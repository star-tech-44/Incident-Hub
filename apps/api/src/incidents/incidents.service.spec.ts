import { NotFoundException } from '@nestjs/common';
import { IncidentsService } from './incidents.service';

describe('IncidentsService', () => {
  let service: IncidentsService;

  beforeEach(() => {
    service = new IncidentsService();
  });

  it('returns seeded dashboard metrics', () => {
    const dashboard = service.dashboard();

    expect(dashboard.incidents).toHaveLength(3);
    expect(dashboard.metrics.active).toBe(2);
    expect(dashboard.metrics.critical).toBe(1);
  });

  it('creates and resolves an incident', () => {
    const incident = service.create({
      title: 'API error rate elevated',
      service: 'public-api',
      summary: 'Five-minute error rate exceeded the alert threshold.',
      severity: 'high',
      commander: 'oncall@example.com',
    });

    expect(incident.status).toBe('investigating');

    const resolved = service.update(incident.id, { status: 'resolved' });
    expect(resolved.resolvedAt).not.toBeNull();
  });

  it('throws for an unknown incident', () => {
    expect(() =>
      service.findOne('00000000-0000-4000-8000-000000000000'),
    ).toThrow(NotFoundException);
  });
});
