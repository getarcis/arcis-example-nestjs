// Minimal controller. The interesting code is in app.module.ts;
// this controller just demonstrates that requests reaching it have
// already passed Arcis's deny path.

import { Body, Controller, Get, Post, Query } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('/')
  root() {
    return { ok: true, message: 'Arcis is live. Try /api/echo with an attack payload.' };
  }

  @Get('/api/echo')
  echoGet(@Query() query: Record<string, unknown>) {
    return { query };
  }

  @Post('/api/echo')
  echoPost(@Body() body: unknown) {
    return { received: body };
  }
}
