// NestJS app module wiring Arcis as a global middleware.
//
// ArcisModule.forRoot({ block: true }) returns a DynamicModule that
// provides the Arcis options + the ArcisMiddleware class. Then we apply
// the middleware to every route in NestModule.configure().
//
// Scope of what this middleware gates against your controllers: the
// full Arcis sanitizer pipeline (XSS, SQL, NoSQL, path, command, SSTI,
// XXE, prompt injection, prototype, LDAP, XPath, header injection) +
// rate limiting + security headers. Bot detection, CSRF, CORS,
// cookies, URL / redirect / file validation, and error scrubbing are
// deliberate opt-ins. See README for the full "does / does not do"
// table.

import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ArcisModule, ArcisMiddleware } from '@arcis/node/nestjs';
import { AppController } from './app.controller.js';

@Module({
  imports: [ArcisModule.forRoot({ block: true })],
  controllers: [AppController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(ArcisMiddleware).forRoutes('*');
  }
}
