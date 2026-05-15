# arcis-example-nestjs

[![CI](https://github.com/getarcis/arcis-example-nestjs/actions/workflows/ci.yml/badge.svg)](https://github.com/getarcis/arcis-example-nestjs/actions/workflows/ci.yml)

> Minimal NestJS + Arcis app using the `@arcis/node/nestjs` adapter. The full Arcis sanitizer pipeline gated against your controller.

## What this is

The smallest possible NestJS demo of Arcis using the [`@arcis/node/nestjs`](https://github.com/Gagancm/arcis/blob/main/packages/arcis-node/src/middleware/nestjs.ts) adapter:

- [`src/app.module.ts`](./src/app.module.ts): wires `ArcisModule.forRoot({ block: true })` and applies `ArcisMiddleware` to every route.
- [`src/app.controller.ts`](./src/app.controller.ts): minimal echo controller; nothing security-related lives here.
- [`src/main.ts`](./src/main.ts): standard NestJS bootstrap.
- [`attack.js`](./attack.js): fires 8 attack payloads at the running server and reports which ones Arcis blocks.

The `@nestjs/common` package is a **type-only** import inside `@arcis/node/nestjs`; non-NestJS users of `@arcis/node` pay no runtime cost for this adapter.

## What this adapter does and does not do

| Protection | `ArcisModule.forRoot({ block: true })` | Where to get it |
|---|---|---|
| Input sanitization (XSS, SQL, NoSQL, path, command, SSTI, XXE, prompt injection, prototype, LDAP, XPath, header injection) | yes | built in |
| Rate limiting (per-IP, in-memory; configurable to Redis) | yes | built in |
| Security headers (CSP, HSTS, X-Frame-Options, etc.) | yes | built in |
| Bot detection | no (opt-in) | `botDetection()` from `@arcis/node/middleware` |
| CSRF protection | no (opt-in) | `csrf()` from `@arcis/node/middleware` |
| CORS | no (opt-in) | NestJS's `enableCors()` in `main.ts`, or `cors()` from `@arcis/node/middleware` |
| Secure cookies | no (opt-in) | `secureCookies()` from `@arcis/node/middleware` |
| URL / redirect / file-upload validation | no (opt-in) | `validateUrl`, `validateRedirect`, `validateFile` from `@arcis/node/validation` |
| Error-leakage scrubbing | no (opt-in) | `errorHandler()` from `@arcis/node/middleware` |

The 8-payload `attack.js` exercises only what `ArcisModule.forRoot({ block: true })` ships out of the box. CSRF / CORS / cookies / bot / validation / error-scrub are deliberate opt-ins because every project enables them on different paths.

## Run it

```bash
npm install
npm start          # listens on http://localhost:3000
npm run attack     # in another shell
```

Expected output:

```
Arcis attack demo against http://localhost:3000
----------------------------------------------------------------
OK     safe     safe input: 200 (passed through, as expected)
BLOCK  xss      <script> in query: 403 (Arcis denied, as expected)
BLOCK  xss      event handler: 403 (Arcis denied, as expected)
BLOCK  sql      '; DROP TABLE users; --: 403 (Arcis denied, as expected)
BLOCK  nosql    { $gt: "" } operator: 403 (Arcis denied, as expected)
BLOCK  path     ../../etc/passwd: 403 (Arcis denied, as expected)
BLOCK  command  ; rm -rf /: 403 (Arcis denied, as expected)
BLOCK  ssti     Jinja2 {{7*7}}: 403 (Arcis denied, as expected)
BLOCK  xxe      DOCTYPE ENTITY: 403 (Arcis denied, as expected)
----------------------------------------------------------------
8 attacks blocked, 1 safe call passed, 0 unexpected
```

## How it works

1. `ArcisModule.forRoot({ block: true })` returns a `DynamicModule` that provides `ARCIS_OPTIONS` and an `ArcisMiddleware` factory.
2. `consumer.apply(ArcisMiddleware).forRoutes('*')` mounts the middleware globally.
3. Each request flows through Arcis before reaching your NestJS controllers. Safe input passes through; attack payloads return 403 from Arcis at the boundary.

## Production rollout note

This example uses `block: true` so the demo is visible. In production, the safer rollout pattern is to start in the default sanitize-and-observe mode, watch the logs to confirm there are no false positives on real traffic, then flip `block: true`. See the [Arcis docs](https://gagancm.github.io/arcis/documentation/configuration.html) for the full configuration surface.

For multi-framework demos: see [arcis-example-express](https://github.com/getarcis/arcis-example-express), [arcis-example-fastapi](https://github.com/getarcis/arcis-example-fastapi), [arcis-example-gin](https://github.com/getarcis/arcis-example-gin), [arcis-example-bun](https://github.com/getarcis/arcis-example-bun).

## License

MIT.
