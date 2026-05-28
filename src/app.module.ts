// NestJS app module wiring Arcis as a global guard.
//
// ArcisGuard implements CanActivate and runs in NestJS's correct
// lifecycle slot (after body-parse, before controller resolution).
// Class-middleware via MiddlewareConsumer does not reliably short-
// circuit the controller pipeline when Arcis writes res.status(403);
// NestJS still calls the controller and the controller's return value
// overwrites the deny response. The guard returns false the moment
// res.headersSent flips true, so the written 403 / 429 passes through
// unmodified. See PR #153 on the Arcis main repo for the CI evidence.
//
// Scope of what this guard gates against your controllers: the full
// Arcis sanitizer pipeline (XSS, SQL, NoSQL, path, command, SSTI, XXE,
// prompt injection, prototype, LDAP, XPath, header injection) + rate
// limiting + security headers. Bot detection, CSRF, CORS, cookies, URL
// / redirect / file validation, and error scrubbing are deliberate
// opt-ins. See README for the full "does / does not do" table.

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ArcisGuard } from '@arcis/node/nestjs';
import { AppController } from './app.controller.js';

@Module({
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useFactory: () => new ArcisGuard({ block: true }),
    },
  ],
})
export class AppModule {}
