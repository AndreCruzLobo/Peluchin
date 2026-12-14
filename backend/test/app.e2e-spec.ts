import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/auth/me rejects requests without a bearer token', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('/access-logs rejects requests without a bearer token', () => {
    return request(app.getHttpServer()).get('/access-logs').expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
