import { Logger } from '@dunx/core';
import { DashboardMiddleware } from '@dunx/dashboard';
import {
  Compression,
  HealthRegistry,
  HttpFactory,
  StaticFiles,
  STRICT_CSP,
  ThrottleGuard,
  type HttpApp,
} from '@dunx/http';
import { ConnectMiddleware } from '@dunx/http/connect';
import { OpenApiModule } from '@dunx/openapi';
import { SwaggerRenderer } from '@dunx/openapi/swagger';
import { AppModule } from './app.module.js';
import { AuthDocs, AuthDocsModule } from './auth-docs.js';
import { AppConfigService } from './config.js';
import { DocsGate, DocsGateModule } from './docs-gate.js';
import { LandingMiddleware } from './landing/landing.middleware.js';
import { ReferenceMiddleware } from './reference/reference.middleware.js';
import { SelfOrigin } from './landing/self-origin.js';
import { RequestTrailMiddleware } from './http/request-trail.js';

/**
 * One app for `bun start`, `bun run tour` and the tests, and one file: `createApp`
 * is exported for the callers that only want the shape, and the block at the
 * bottom serves it when this file is the entry point.
 *
 * Everything between `create()` and `listen()` may still shape the server; after
 * `listen()` each of these throws.
 */
export const createApp = async (): Promise<HttpApp> => {
  const app = await HttpFactory.create(
    // `forRootAsync` because `contribute` needs `AuthDocs`, which the container
    // owns and the graph cannot supply synchronously.
    OpenApiModule.forRootAsync({
      root: AppModule,
      // Its own scope, so the modules exporting `AuthDocs` and `DocsGate` go in
      // *these* imports; importing them into the root does not reach the factory.
      imports: [AuthDocsModule, DocsGateModule],
      inject: [AuthDocs, DocsGate] as const,
      /**
       * Which documentation UI, and its configuration. Beside `root` rather
       * than in the factory: the controller declares its routes before a
       * container exists. `/api/reference` serves the other one dunx ships.
       */
      renderer: new SwaggerRenderer({
        title: 'dunx full example - API',
        docExpansion: 'list',
        filter: true,
        tryItOutEnabled: true,
        persistAuthorization: true,
        displayRequestDuration: true,
        operationsSorter: 'alpha',
        tagsSorter: 'alpha',
        syntaxHighlight: { theme: 'nord' },
        // The source of an expression, not a function: the page renders server
        // side, so a closure cannot travel. Async because swagger-ui awaits it;
        // without it `/api/docs` ran no sign-in and every route answered 401.
        requestInterceptor: `(() => {
          let ready;
          const ensure = () => (ready ??= (async () => {
            const me = await fetch('/api/profile', {
              headers: { accept: 'application/json' },
            });
            if (me.status !== 401) return;
            await fetch('/api/auth/sign-in/anonymous', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
            });
          })());
          return async (req) => {
            await ensure();
            req.headers['x-dunx-example'] = '1';
            return req;
          };
        })()`,
      }),
      useFactory: (authDocs: AuthDocs, docs: DocsGate) => ({
        title: 'dunx full example',
        version: '0.1.0',
        description:
          'Every part of dunx in one service. Generated from the same zod schemas ' +
          'the routes validate against.\n\n[Back to the demo](/)',
        // A provider, asked for its fragment when the document is generated.
        contribute: [authDocs],
        // A hierarchy the sidebar draws from, declared once beside the document
        // rather than repeated on every operation. 3.1 carries it as
        // `x-tagGroups`, which Scalar reads and Swagger UI ignores.
        tagGroups: [
          { name: 'Content', tags: ['Notes', 'Events', 'Demo'] },
          {
            name: 'Data',
            tags: ['Crud', 'Versioning', 'Catalog', 'Ledger', 'Reports'],
          },
          { name: 'Media', tags: ['Files', 'Images'] },
          { name: 'Accounts', tags: ['Auth', 'Users', 'Profile', 'Tenants'] },
          { name: 'Background', tags: ['Jobs', 'Mail', 'Messaging'] },
          {
            name: 'Platform',
            tags: [
              'Wiring',
              'Cookies',
              'Cache',
              'Limits',
              'Health',
              'Trace',
              'Flaky',
            ],
          },
        ],
        // Out of the factory because it closes over an `Auth` the container
        // owns, and spread because `exactOptionalPropertyTypes` separates absent
        // from explicitly undefined. `ReferenceMiddleware` gets the same gate.
        ...(docs.enabled
          ? { authorize: (req: Bun.BunRequest) => docs.admits(req) }
          : {}),
      }),
    }),
    {
      /**
       * What is left. `requestLogging`, `cors`, `prefix`, `trustProxy`, `relay`
       * and `relayChannel` all read from validated config or from the container,
       * so `AppHttpOptions` answers those (`http/http-options.ts`).
       *
       * `binaryType` is server-wide and selects what a *binary* frame is, so
       * chat's JSON text is unaffected and `TelemetryGateway` gets Blobs.
       */
      // The logo on stdout before boot, when this file is what `bun start` runs
      // rather than a test importing `createApp`.
      banner: import.meta.main,
      websocket: { idleTimeout: 30, binaryType: 'blob' },
      // h2c alongside HTTP/1.1 on one port, which is what a proxy in front
      // speaks. `http1: false` would refuse HTTP/1.x, and every gateway with it.
      http2: true,
      // Not on `AppHttpOptions`: that file is vendored into `@dunx/create-app`'s
      // `http` feature, and an override there would turn metrics on for every
      // scaffold that picked `http` without picking `stats`.
      metrics: true,
      strict: false,
      // `@Controller('swatches', { version: '1' })` serves `/api/v1/swatches`.
      // A controller that declares no version keeps its unversioned path.
      versioning: { type: 'uri' },
      // A weak `ETag` on every value a `GET` route returns, and a 304 when the
      // client already has it. Not on `AppHttpOptions`, which is vendored.
      etag: true,
      // Every response, the 404 and mapped errors included. The landing page's
      // favicon is a `data:` URI, hence the one addition to the strict policy.
      // The API explorers, the dashboard and the email preview send their own.
      securityHeaders: {
        contentSecurityPolicy: `${STRICT_CSP}; img-src 'self' data:`,
      },
    },
  );

  // The imperative half, unchanged and still supported: `use`, `set`,
  // `enableCors` and `setGlobalPrefix` all still work, and a call here wins over
  // the provider because it happens after construction.
  //
  // First, ahead of everything. Its `authorize` answers 404 to a stranger; a
  // guard running earlier would answer 401 and confirm the mount exists.
  app.use(DashboardMiddleware);
  app.use(Compression);
  // Before the rate limit: twenty hashed bundles must not spend a request budget.
  app.use(StaticFiles);
  app.use(LandingMiddleware);
  // The second renderer, over the same document. `OpenApiModule` mounts one.
  app.use(ReferenceMiddleware);
  app.use(RequestTrailMiddleware);
  // After anything that establishes the caller, since that decides the subject.
  app.use(ThrottleGuard);
  // Last. An RPC is logged by the request logger outermost and gets the app's
  // CORS, which is the point of serving Connect as middleware rather than on a
  // second port. `ThrottleGuard` above reaches it too: an RPC path is claimed,
  // so it is not the 404 the guard's early return exists for.
  app.use(ConnectMiddleware);
  return app;
};

/**
 * One service, every part of dunx, and it stays up. `bun run tour` is the
 * scripted walkthrough that exits; this is the thing you open in a browser.
 *
 * **There is nothing here about queues.** `JobsModule` sets `consume: true` on its
 * `QueueModule`, so the container starts the workers at `onInit` and stops them at
 * `onShutdown` - before the database they depend on. A queue with a `background`
 * handler is forked by bullmq into `jobs/jobs.processor.ts`, so there is no second
 * process to run and no second command to remember.
 */
const start = async (): Promise<void> => {
  const app = await createApp();
  app.enableShutdownHooks();

  const config = app.get(AppConfigService);
  const logger = app.get(Logger);
  const url = await app.listen(config.get('port'));
  // The one thing a provider cannot work out for itself.
  app.get(SelfOrigin).set(url);
  // The readiness report the orchestrator will read, printed once at boot so the
  // first thing in the log is what is actually working.
  for (const check of (await app.get(HealthRegistry).readiness()).checks) {
    const mark = check.state === 'up' ? '✓' : '·';
    logger.info(`${mark} ${check.name} - ${check.detail ?? check.state}`);
  }

  logger.info(`listening on ${url}`);
  logger.info(`docs      ${new URL('api/docs', url).href} (swagger-ui)`);
  logger.info(`reference ${new URL('api/reference', url).href} (scalar)`);
  logger.info(`openapi   ${new URL('api/openapi.json', url).href}`);
  logger.info(`live      ${new URL('api/health/live', url).href}`);
  logger.info(`ready     ${new URL('api/health/ready', url).href}`);
  logger.info(`dashboard ${new URL('api/dashboard', url).href}`);
  logger.info(
    `queues    ${new URL('api/dashboard/queues', url).href} (bull-board)`,
  );
  logger.info('ctrl-c to stop');

  // Nothing else to do: the server holds the process open, and the shutdown
  // hooks resolve this once a signal arrives.
  await app.closed;
};

// False when a test or the tour imports this file for `createApp` alone, which is
// what lets one module be both the entry point and the app's definition.
if (import.meta.main) {
  start().catch((error: unknown) => {
    console.error('[full] failed to start', error);
    process.exit(1);
  });
}
