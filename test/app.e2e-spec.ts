import { INestApplication, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Server } from 'http';
import request from 'supertest';
import { AppModule } from '../src/app.module';

type HealthResponseBody = {
  status: string;
  timestamp: string;
};

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    await app.init();
  });

  it('GET /api/v1/health returns ok', async () => {
    const server = app.getHttpServer() as Server;
    const res = await request(server).get('/api/v1/health').expect(200);
    const body = res.body as HealthResponseBody;
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeDefined();
  });

  afterEach(async () => {
    await app.close();
  });
});
