import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { context, propagation, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
  TracerProvider,
  type ReadableSpan,
} from '@opentelemetry/sdk-trace';

/**
 * One SDK for the whole run. `bun test` runs every file in one process and the
 * API's global provider can be registered once, so a second suite registering
 * its own would silently keep exporting to the first one's exporter.
 */
export const exporter = new InMemorySpanExporter();

trace.setGlobalTracerProvider(
  new TracerProvider({
    spanProcessors: [new SimpleSpanProcessor({ exporter })],
  }),
);
context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
propagation.setGlobalPropagator(new W3CTraceContextPropagator());

/** The finished spans in `traceId`, which keeps one test's spans from another's. */
export const spansOf = (traceId: string): readonly ReadableSpan[] =>
  exporter
    .getFinishedSpans()
    .filter((span) => span.spanContext().traceId === traceId);
