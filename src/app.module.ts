// NestJS app module wiring Arcis as a global middleware.
//
// ArcisModule.forRoot({ block: true }) returns a DynamicModule that
// provides the Arcis options + the ArcisMiddleware class. Then we apply
// the middleware to every route in NestModule.configure().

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
