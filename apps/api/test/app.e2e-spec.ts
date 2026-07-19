import type { IncidentDashboard } from '@incident-hub/shared';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request, { type Response } from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/api/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect((response: Response) => {
        const body = response.body as { status: string; service: string };
        expect(body).toMatchObject({
          status: 'ok',
          service: 'incident-hub-api',
        });
      });
  });

  it('/api/incidents/dashboard (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/incidents/dashboard')
      .expect(200)
      .expect((response: Response) => {
        const body = response.body as IncidentDashboard;
        expect(body.incidents).toHaveLength(3);
        expect(body.metrics.active).toBe(2);
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
