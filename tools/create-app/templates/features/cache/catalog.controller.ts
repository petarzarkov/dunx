import { Controller, Delete, Get, type Input } from '@dunx/http';
import { z } from 'zod';
import { Catalog, type Quote } from './catalog.service.js';

const QuoteParams = z
  .object({ symbol: z.string().min(1).max(12) })
  .meta({ id: 'QuoteSymbol', description: 'The instrument to quote' });

const oneQuote = { params: QuoteParams } as const;

const SymbolPrefix = z
  .object({ prefix: z.string().min(1).max(12) })
  .meta({ id: 'QuotePrefix', description: 'Symbols starting with this' });

const byPrefix = { query: SymbolPrefix } as const;

/**
 * `Cache.wrap` behind read one, read it again, drop it. The second read of a
 * symbol leaves `loads` where it was. `cached` and `DELETE /` list and drop by
 * symbol prefix.
 */
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: Catalog) {}

  @Get('/', {})
  stats(): { loads: number } {
    return { loads: this.catalog.loads };
  }

  @Get('/cached', byPrefix)
  async cached({ query }: Input<typeof byPrefix>): Promise<{
    symbols: string[];
  }> {
    return { symbols: await this.catalog.cached(query.prefix) };
  }

  @Delete('/', byPrefix)
  async evictMatching({
    query,
  }: Input<typeof byPrefix>): Promise<{ evicted: number }> {
    return { evicted: await this.catalog.evictMatching(query.prefix) };
  }

  @Get('/:symbol', oneQuote)
  quote({ params }: Input<typeof oneQuote>): Promise<Quote> {
    return this.catalog.quote(params.symbol);
  }

  @Delete('/:symbol', oneQuote)
  async evict({
    params,
  }: Input<typeof oneQuote>): Promise<{ evicted: boolean }> {
    return { evicted: await this.catalog.evict(params.symbol) };
  }
}
