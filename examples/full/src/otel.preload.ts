import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { context, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { BatchSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';

/**
 * The SDK `OtelModule` reports to, registered here because dunx never
 * configures one. A preload rather than an import in `main.ts`, so the bullmq
 * fork that runs `background` jobs registers its own as well.
 *
 * Unset `OTEL_EXPORTER_OTLP_ENDPOINT` registers nothing: every span stays the
 * API's non-recording one and dunx keeps minting the trace ids it logs, which
 * is how `bun start` runs. The exporter reads the variable itself, along with
 * any other `OTEL_EXPORTER_OTLP_*` setting.
 */
const provider = Bun.env['OTEL_EXPORTER_OTLP_ENDPOINT']
  ? new TracerProvider({
      resource: resourceFromAttributes({
        'service.name': Bun.env['OTEL_SERVICE_NAME'] ?? 'dunx-full',
      }),
      spanProcessors: [
        new BatchSpanProcessor({ exporter: new OTLPTraceExporter() }),
      ],
    })
  : undefined;
if (provider !== undefined) {
  // What SDK 2's `NodeTracerProvider.register()` did: the provider, and the
  // context manager that keeps a span active across `await`.
  trace.setGlobalTracerProvider(provider);
  context.setGlobalContextManager(
    new AsyncLocalStorageContextManager().enable(),
  );
  // Flushes the last batch once the shutdown hooks have drained the app and the
  // loop empties on its own.
  process.once('beforeExit', () => provider.shutdown());
}

/**
 * Exports the last batch. For a caller that ends the process itself, which
 * `process.exit()` does without ever emitting `beforeExit`.
 */
export const flushTraces = async (): Promise<void> => {
  await provider?.shutdown();
};
