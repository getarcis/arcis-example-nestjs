// NestJS bootstrap. Stand up the platform-express factory, mount the
// AppModule, and listen on port 3000. The AppModule applies
// ArcisMiddleware globally; nothing else to wire up here.

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`arcis-example-nestjs listening on http://localhost:${port}`);
  console.log('In another shell: node attack.js');
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
