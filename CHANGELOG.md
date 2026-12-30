# Changelog

Every release, newest first. Written by `bun run version` from the commits in the
release range. Every @dunx package shares one version and ships together, so a
release covers all of them.

## 3.10.9 - 2026-12-30

Caches degrade on Redis timeouts and dropped TLS, nodemailer 11, Bun 1.5.0

A cache with degrade: true answers a miss when Redis accepts a connection and never
replies, when a command hits the idle timeout, and when a rediss:// server drops the
TLS handshake. It threw for all three before. A rejected certificate still throws.
@dunx/infra accepts nodemailer 11 alongside 10. Bun 1.5.0 is tested, and every
dependency is at its latest.

### Fixes

- **redis**: a dropped TLS handshake counts as a connection error ([`bea45c0`](https://github.com/petarzarkov/dunx/commit/bea45c0669b1043c15f176416e4e5d6bb8d5548c))
- **build**: let a commit touch a file bun lint ignores ([`1359f42`](https://github.com/petarzarkov/dunx/commit/1359f42e56fd88374e7464ba3e0204d319e84f57))
- **redis**: treat a connection or idle timeout as a connection error ([`29329de`](https://github.com/petarzarkov/dunx/commit/29329deb08b0f553af45702f81f28c49dc85ab47))

### Documentation

- give one error bound for the histogram's min and max ([`8be3c06`](https://github.com/petarzarkov/dunx/commit/8be3c06bee8d21975dc92c53f560bed0683678f6))

### Other changes

- configure bun fmt in bunfig.toml ([`b4abd07`](https://github.com/petarzarkov/dunx/commit/b4abd07c1476ec16017bd2342b81bf7b4ff0e73a))
- **build**: check every staged bun lint command, and that there is one ([`7016f2e`](https://github.com/petarzarkov/dunx/commit/7016f2eb5f0c89637bfc3d4efaf8d42f6a780a12))
- name the promised lint rules, and match a rollback message exactly ([`8e58d7a`](https://github.com/petarzarkov/dunx/commit/8e58d7a5a02c62e22ae51cb30c435c2d0377c56c))
- configure bun lint in bunfig.toml ([`3c205aa`](https://github.com/petarzarkov/dunx/commit/3c205aab1498c18a87b373b5b40f42f69f3df4a1))
- **examples**: trim the compiled binary ([`20e33a4`](https://github.com/petarzarkov/dunx/commit/20e33a42018c8bd999978dd449cbd63b16cf41bc))
- bun lint in place of oxlint ([`1a7d7cf`](https://github.com/petarzarkov/dunx/commit/1a7d7cf5c5e617cf323e795559bbb66812e3c71e))
- **deps**: Bun 1.5.0 and every dependency at its latest ([`65e4961`](https://github.com/petarzarkov/dunx/commit/65e496135d1b513642de62944f5b687215d7be41))

## 3.10.8 - 2026-12-15

Startup banner, cache batch operations, ttl and tags

AppFactory.create({ banner }) and HttpFactory.create({ banner }) print the dunx
logo and Bun version, or given text, to stdout before boot; off by default.
Cache gains batch reads and writes, has, take, clear, ttl and tag invalidation,
with fixes to tag markers during invalidation and L1 promotion capped at the L2
lifetime.

### Features

- **core**: print a startup banner with AppFactory.create({ banner }) ([`d126c78`](https://github.com/petarzarkov/dunx/commit/d126c78d8da4fcb4bfa175ed7fc4b021ace753ab))
- **cache**: batch reads and writes, has, take, clear, ttl and tags ([`9f4c97d`](https://github.com/petarzarkov/dunx/commit/9f4c97d0a62427a7bae099d8e65973c5f53b558b))

### Fixes

- **core**: print no banner for a blank string, drop a CRLF tail, colour once ([`ad1fdfb`](https://github.com/petarzarkov/dunx/commit/ad1fdfbbce76d9abd7af85245fbb50dd1b10e658))
- **cache**: an expired memory entry is not counted as deleted; document marker eviction ([`79ca82a`](https://github.com/petarzarkov/dunx/commit/79ca82a788c2e32520e5798bb04459d0933314f7))
- **cache**: keep markers written during an invalidation, cap L1 promotion at the L2 lifetime ([`a43c97e`](https://github.com/petarzarkov/dunx/commit/a43c97e444b7fb389290960c588d1950efe96d90))
- **cache**: reserve the tag marker root, dedupe setMany, invalidate in parallel ([`52c658c`](https://github.com/petarzarkov/dunx/commit/52c658c455cc4bbd7ae07b7c7bc282bbbb36b158))

## 3.10.7 - 2026-11-28

Cache key listing and prefix deletion, Bun 1.4.5, latest dependencies

Cache.keys(pattern) lists keys by Redis MATCH glob and Cache.delByPrefix(prefix)
removes every key under a literal prefix, both inside the module prefix.
RedisCacheStore pages with SCAN and drops each page with one UNLINK, never KEYS;
MemoryCacheStore matches the same rules without a RegExp. Bun 1.4.5 and every
dependency at its latest, with OpenTelemetry on @opentelemetry/sdk-trace 3.

### Features

- **cache**: list keys by pattern and delete by prefix ([`27b0174`](https://github.com/petarzarkov/dunx/commit/27b01742721acb791e03ab059919d0b563e8bde3))

### Fixes

- **docs**: never show a chunk loaded for a previous key ([`0ffed02`](https://github.com/petarzarkov/dunx/commit/0ffed02ed2da61c6ae61be10b74d0c02945b4dab))
- **cache**: Redis-exact matching, distinct tiered counts, no L1 refill ([`f41ed5f`](https://github.com/petarzarkov/dunx/commit/f41ed5fc61dd94d13b6259788ca7e1a8262ff029))

### Documentation

- **metrics**: list all five recorded cache operations ([`f8c6703`](https://github.com/petarzarkov/dunx/commit/f8c670344278dca1a052d07852e636137f6eb117))
- re-measure the Bun SQL binding issues on 1.4.5 ([`b8202e5`](https://github.com/petarzarkov/dunx/commit/b8202e5be149abb243a1a18283b7748376f27d61))
- remove the live demo and Firecracker references ([`f10a94a`](https://github.com/petarzarkov/dunx/commit/f10a94a9ebca875b186b0699900d5962de897ab7))

### Other changes

- **deps**: move to @opentelemetry/sdk-trace 3 ([`7936874`](https://github.com/petarzarkov/dunx/commit/7936874a2f9014488754dc300dd31dbed65fe1b7))
- **deps**: bun update --latest across every workspace ([`4eef9e9`](https://github.com/petarzarkov/dunx/commit/4eef9e9e10e566aeeca96b85f2325b53a1d0ea9d))
- **deps**: Bun 1.4.5 and every same-major update ([`06972a0`](https://github.com/petarzarkov/dunx/commit/06972a0cc92661762d8d951732c3b06be52a1d50))

## 3.10.6 - 2026-10-30

Circuit breaker and bulkhead in ResiliencePolicy, Bun 1.4.4

ResiliencePolicy takes an optional CircuitBreaker, opening on consecutive
failures or a failure rate over recent attempts, and a Bulkhead capping
concurrent calls with a bounded, time-limited queue. Both answer through
fallback and surface as 503s when unhandled.

### Features

- **core**: failureRate on CircuitBreaker, maxWaitMs on Bulkhead ([`a927b06`](https://github.com/petarzarkov/dunx/commit/a927b0664fba83bacd3e4b45e19ce573ab3e9202))
- **core**: circuit breaker and bulkhead in ResiliencePolicy ([`055a812`](https://github.com/petarzarkov/dunx/commit/055a8127808f4f916292950ce4853daa13bd1fa9))

### Fixes

- **hooks**: find bun when the git client starts without it on PATH ([`f1426e5`](https://github.com/petarzarkov/dunx/commit/f1426e50133ee2cc2f91b9c23cab4a199a34be2c))
- follow Bun 1.4.4's Date binding, close codes and SQL arrays ([`af8e20c`](https://github.com/petarzarkov/dunx/commit/af8e20c577fb7162e73498d0f1001f6b65a74d89))

### Documentation

- the Prettier printer needs .oxfmtrc.json gone, not just a [fmt] section ([`9ad7d40`](https://github.com/petarzarkov/dunx/commit/9ad7d40a5dad44e0c8134cfdc1c3c3e7a8a35531))

### Other changes

- Bun 1.4.4, and bun fmt in place of oxfmt ([`a9bd1d9`](https://github.com/petarzarkov/dunx/commit/a9bd1d9c4cdb48b08a5839aa637dcb7cb5997d80))

## 3.10.5 - 2026-10-22

Listener hostname, per-route body and query parsers, declared route status

A 204 or 304 response is now always sent without a body, even when the
handler returns a value.

### Features

- **examples**: use listener hostname and a route bodyParser in examples/full ([`61b6f41`](https://github.com/petarzarkov/dunx/commit/61b6f4163e7e0d2656681633d2c44f546c40f051))
- **http**: support per-route body and query parsers ([`1e887bc`](https://github.com/petarzarkov/dunx/commit/1e887bcf4fbc66e235f5d2f31627b1c4cf636882))
- **http**: configure hostname for HTTP and gateway listeners ([`79ef3bb`](https://github.com/petarzarkov/dunx/commit/79ef3bbf3251da9e01b891a9a21f099379a87aa2))
- **http**: expose declared status in route context ([`8de97d4`](https://github.com/petarzarkov/dunx/commit/8de97d443ef1f55c3f2625fa959d03a48a970239))

### Fixes

- **http**: await an async queryParser and skip the clone on buffered bodies ([`2149827`](https://github.com/petarzarkov/dunx/commit/2149827c12b8cf4f93849776935f4fdc6da20b69))
- **http**: keep cookies on a replayed custom-body request ([`2b571dc`](https://github.com/petarzarkov/dunx/commit/2b571dc5261e6837c327146b03b2ebcdc553d996))
- **http**: preserve declared bodyless response statuses ([`37df30e`](https://github.com/petarzarkov/dunx/commit/37df30e2b97b38b9a453552ef430a6538be368a1))

### Documentation

- **mcp**: refresh controller guide corpus ([`b86fe09`](https://github.com/petarzarkov/dunx/commit/b86fe090facd3049b057605d2bf46c93e05909f5))

## 3.10.4 - 2026-10-20

Bun 1.4.3, log filters, leak fixes, hot-path URL parsing

### Features

- **logger**: log filters through @arkv/logger 0.14.0 ([`8632f21`](https://github.com/petarzarkov/dunx/commit/8632f212cdf1c95565c796e49f4918f0bc7e2fa4))

### Fixes

- **http**: sync the notes template and regenerate the MCP corpus ([`2b8e180`](https://github.com/petarzarkov/dunx/commit/2b8e180c8a8a13bd403ce6872fca7f3f2330986e))
- **http**: default Input's type argument to RouteSchemas ([`76559a5`](https://github.com/petarzarkov/dunx/commit/76559a58b281284175af42ce521c54a5eb2b6c59))
- **schedule**: keep a fired one-shot listed, only release its handler ([`a468c18`](https://github.com/petarzarkov/dunx/commit/a468c184f387bb907c6ddd2bac814373a76a737f))
- bound three unbounded-growth leaks ([`6c0f3b1`](https://github.com/petarzarkov/dunx/commit/6c0f3b1e80ab6ba5a624a03c74a1cb88e3f09049))
- **redis**: drop the subscriber leak workarounds 1.4.3 made unnecessary ([`cfc6efb`](https://github.com/petarzarkov/dunx/commit/cfc6efb9060a2fb30ce24ffc5e6ae59f629f61e1))
- **example**: an email filter that skips version tags and reaches josé ([`f3ec1d1`](https://github.com/petarzarkov/dunx/commit/f3ec1d1a4f90a70bb8907215099340186ec76402))

### Performance

- avoid per-request URL parsing, memoize the dashboard snapshot ([`13ed886`](https://github.com/petarzarkov/dunx/commit/13ed886b1a175327f345841867a0cfd1e529bb0b))

### Refactors

- **examples**: count with private fields again ([`55f9ff3`](https://github.com/petarzarkov/dunx/commit/55f9ff385a1f35403416a868cf30c29d6b3f942f))

### Documentation

- where to bound a slow route, and the client under bullmq ([`4a87be8`](https://github.com/petarzarkov/dunx/commit/4a87be850890823600548075acaed3c715bcbbb3))
- name bun check as the type gate and the examples/minimal exception ([`ffc1d76`](https://github.com/petarzarkov/dunx/commit/ffc1d76bfa22dd7c289aa028377d8664b5bf9b68))

### Other changes

- bun check for consumers too, and the docs suite in parallel ([`90ac153`](https://github.com/petarzarkov/dunx/commit/90ac153dd0d6c14e75ab06ee3df43a8ddf9516bd))
- require Bun 1.4.3 ([`346fe74`](https://github.com/petarzarkov/dunx/commit/346fe74a11feb11b26e7f28efa1960d8e0aa13e2))
- typecheck workspaces with bun check ([`f0b0e52`](https://github.com/petarzarkov/dunx/commit/f0b0e5259d4836bedd05b7f8dafe311b5df8ca08))

## 3.10.3 - 2026-10-14

OpenAPI tag groups, brotli compression, split cache TTLs

OpenApiModule takes tagGroups, emitted as x-tagGroups under 3.1 or as a
parent on each tag under specVersion 3.2.0. Compression offers brotli now
that Bun 1.4.3 honours its level. TieredCacheStore takes separate local and
remote TTLs, and core and http drop allocations on their hot paths.

Breaking for 3.10.2 callers:

- @Controller's route filter takes includes and excludes. The singular
  include and exclude are gone.
- @dunx/infra exports TieredCacheOptions in place of TieredCacheInit, and
  promoteTtl is now ttl. An object still passing promoteTtl compiles only
  when untyped, and its value is ignored for the 30s default.

### Features

- **openapi**: hierarchical tag groups, as x-tagGroups or 3.2 parent ([`9656a03`](https://github.com/petarzarkov/dunx/commit/9656a0346ad80733474459fbaf6fdd7da0b202c7))
- **http**: brotli in Compression, now that Bun 1.4.3 honours its level ([`5f5ae7f`](https://github.com/petarzarkov/dunx/commit/5f5ae7f27f98f80ff2da488ebd77ded60e5d6b35))

### Fixes

- **openapi**: validate tag groups and warn on tags 3.1 viewers hide ([`ab773ff`](https://github.com/petarzarkov/dunx/commit/ab773ff900c91f4d9712dec864a67d7f5c17cb9d))
- **mcp**: regenerate the corpus from LF sources ([`a2595be`](https://github.com/petarzarkov/dunx/commit/a2595bebeb921994b8d88551272493ff8a450210))
- **http**: sync corpus and verify filter priority ([`deb0a18`](https://github.com/petarzarkov/dunx/commit/deb0a182722249ab4eae8fbc812ff5790aa8e234))
- **http**: support plural controller filters ([`0b7abfd`](https://github.com/petarzarkov/dunx/commit/0b7abfdb1c15bdd4427cba34946a3f75bd5c8019))
- **mcp**: regenerate corpus with LF sources ([`042f46a`](https://github.com/petarzarkov/dunx/commit/042f46a7d1917a95f9254d2c595297d726e28b1e))
- **cache**: refresh generated corpus and docs ([`8635dc9`](https://github.com/petarzarkov/dunx/commit/8635dc987944d00ed33e34a82f5635701ac636ed))
- **cache**: separate local and remote TTLs ([`9f98723`](https://github.com/petarzarkov/dunx/commit/9f987239a4f244c2464803615f5a430cafa9beff))

### Performance

- **http**: cut per-request allocations on the hot path ([`46a63d7`](https://github.com/petarzarkov/dunx/commit/46a63d7e9766229a7b413d318634b64cf10de590))
- **core**: index token ownership, cut a pass from export sets, skip absent-SDK spans ([`fbc2cb0`](https://github.com/petarzarkov/dunx/commit/fbc2cb0feb08d028ee8a1203ec9aaade770588c2))
- **http**: skip premature idempotency sweeps ([`a32b799`](https://github.com/petarzarkov/dunx/commit/a32b799e925b89f41200c556c035de8ecc9825e9))

### Documentation

- **notes**: re-measure the queue shutdown leak on Bun 1.4.3 ([`c9281d9`](https://github.com/petarzarkov/dunx/commit/c9281d9defaa2bbe0a075a8a2f385e028fe06798))

### Other changes

- **examples**: print the services' logs when compose up fails ([`b1fde30`](https://github.com/petarzarkov/dunx/commit/b1fde30843e4525554b560aeac3376946724837c))
- **http**: drop the removed @Controller include and exclude aliases ([`d6f0519`](https://github.com/petarzarkov/dunx/commit/d6f05190951bfc788350b155aeaebec03b95bfd3))
- **mcp**: regenerate the corpus for the tag hierarchy section ([`85d2d26`](https://github.com/petarzarkov/dunx/commit/85d2d26ccd35f61dd65babbe1cff40372b272eee))
- **deps**: Bun 1.4.3 and the current dev tooling ([`cab0151`](https://github.com/petarzarkov/dunx/commit/cab0151e6a2f7a80619dbc88431ffd49d13b7733))

## 3.10.2 - 2026-10-08

Providers resolve their dependencies in the module that declares them

A globally exported provider with private dependencies could fail to boot
depending only on import order, because it was built in the scope of
whichever module asked for it first. The injector now builds each declared
provider in its owning module's scope, so its private dependencies stay
reachable and a consumer's binding for the same token is not picked up.

An app-level override of an exported provider keeps that owner too: the
importing modules now share the owner's substitute binding, so the override
resolves its dependencies in the declaring module and stays one instance.

### Fixes

- **core**: keep the declaring scope for an overridden exported provider ([`b17bcb6`](https://github.com/petarzarkov/dunx/commit/b17bcb6f4f5e1ee4bc15163bc7edd9ae1328600e))
- **core**: resolve providers in their declaring module scope ([`87077ef`](https://github.com/petarzarkov/dunx/commit/87077efbff1c64ecfa50857edb2bbb17dd034659))

### Documentation

- **mcp**: refresh module scope guidance ([`2205470`](https://github.com/petarzarkov/dunx/commit/2205470e54db632f7f0ca163f0fff14eb679f945))
- address review on the plain-language pass ([`dcecc4c`](https://github.com/petarzarkov/dunx/commit/dcecc4cd6a9db2c902eb2ced11490b57ab613c60))
- plain-language pass over the guides and the remaining READMEs ([`d9c0314`](https://github.com/petarzarkov/dunx/commit/d9c0314af1829da4bf3006fc4529e520f6789841))
- plain-language pass on three package READMEs and the Nest migration guide ([`50b15dd`](https://github.com/petarzarkov/dunx/commit/50b15dd932fff7e513610fd590170ea62256b177))

### Other changes

- **review**: skip the push review on fork pull requests ([`bb316f1`](https://github.com/petarzarkov/dunx/commit/bb316f10683dfd9436679733c0ed822328030a86))

## 3.10.1 - 2026-09-26

Connection passwords kept out of url boot errors, shared helpers, and faster CORS and security headers

The Redis and websocket relay url checks no longer write the url as given
into their boot errors, so a wrong scheme or an unparseable url cannot log
a password. The check and redactUrl live once in @dunx/core as assertUrl,
and AMQP, Redis and both relays use it.

@dunx/core also exports within(), the one timer race that the queue, AMQP,
database, dashboard and health code had each written for themselves. The
dashboard's probe bound is the health registry's, and a probe that times
out there now reads "no answer in N ms".

In @dunx/testing, TestClient, Http2Client and TestServer are classes, and
testClient(), http2Client() and createTestServer() return them. close
stays bound, so afterAll(server.close) works; request and json now need
their receiver. A hand-built object typed as Http2Client no longer
satisfies it. The CSRF check and ConsoleLogger's stdout batch are classes
too.

With securityHeaders on, the responses dunx builds carry the headers from
construction instead of a per-response walk, and CORS routes keep the
direct path. As a share of raw Bun.serve on a JSON route: securityHeaders
84.9% to 91.8%, cors 82.4% to 90.2%, both 73.7% to 83.5%.

### Features

- **example**: the demo page as a guided walkthrough, with the 3.10 features ([`d0c7f76`](https://github.com/petarzarkov/dunx/commit/d0c7f76317228b8d69478f4213000b02eb69a497))

### Fixes

- **testing**: keep TestServer.close bound, so afterAll(server.close) works ([`65983df`](https://github.com/petarzarkov/dunx/commit/65983dff85b4c98c05c84a7c04f7dcf300f40c9a))
- **mcp**: keep structuredContent for a tool that answers with a class instance ([`d909bc9`](https://github.com/petarzarkov/dunx/commit/d909bc90f8f473470dba05492c073fb1d13c0adb))
- **core**: keep connection passwords out of url boot errors ([`9bd922a`](https://github.com/petarzarkov/dunx/commit/9bd922a8ac488a124bb701138dda4673f2bca6da))
- **example**: the walkthrough on a phone ([`aefa037`](https://github.com/petarzarkov/dunx/commit/aefa037bb4990cb83485532575e719f5175a333e))

### Performance

- **http**: prebuilt security headers, and CORS on the direct path ([`ac31a56`](https://github.com/petarzarkov/dunx/commit/ac31a56d7d09eb0d300bfa7d445103d144afa5d4))

### Refactors

- **http**: withCors stamps through withResponseStamp ([`3069797`](https://github.com/petarzarkov/dunx/commit/3069797a664ff25e252f75380ae78888d950d702))
- classes for the testing clients, CSRF and the stdout batch ([`57913d4`](https://github.com/petarzarkov/dunx/commit/57913d4c666416a3ad6efdae13628e5ac5dc3260))
- one declaration for the timeout race, probe bound, route walk and handler selection ([`131c49c`](https://github.com/petarzarkov/dunx/commit/131c49caaeb16870b9bbaccf140ca1e6225a3748))

## 3.10.0 - 2026-09-25

Tracing, security headers, CSRF, idempotency, versioning, ETags and cookies

OpenTelemetry spans come through an always-bound Tracer that is a no-op until
an app imports OtelModule from @dunx/core/otel: the HTTP server and client,
database queries, Redis commands, bullmq jobs and AMQP messages, with log
lines joined to the recording span and trace context carried into forked
workers.

The HTTP layer gains opt-in securityHeaders, token-free CSRF protection from
Fetch Metadata, Idempotency-Key support over a memory or Redis store, API
versioning by URI, header or media type with Deprecation and Sunset headers,
ETags with conditional GET, and signed cookies with key rotation. Each is
wired at boot, so an app that leaves it off pays nothing.

Upgrading covers what changes without opting in: the explorer and dashboard
pages send their own CSP, an unmatched-path flood logs one line a second, a
304 carries the Vary its 200 had, and req.cookies exists on an unmatched path.

### Features

- **http**: signed cookies, and req.cookies on an unmatched path ([`dfa2507`](https://github.com/petarzarkov/dunx/commit/dfa2507f3774b667016ea45998e4abe723938dfc))
- **http**: ETags and conditional GET, opt-in, on serialized values ([`99acb98`](https://github.com/petarzarkov/dunx/commit/99acb985829a2cdd48ab586b2e11256618f4bb78))
- **http**: API versioning by URI, header or media type, with deprecation ([`b6c698d`](https://github.com/petarzarkov/dunx/commit/b6c698d59029b7fb1721c35bec2a67df97bf5f9c))
- **http**: throttle request logging's warn for unmatched paths ([`13f3727`](https://github.com/petarzarkov/dunx/commit/13f37272c0f8f4936ec5bd7a45868bd436d6a252))
- **http**: CSRF protection by Fetch Metadata, opt-in, applied at boot ([`d7db586`](https://github.com/petarzarkov/dunx/commit/d7db586b5b302fc39aca2bc580fe5335f6971a1b))
- **http**: Idempotency-Key support, opt-in per route ([`65e13aa`](https://github.com/petarzarkov/dunx/commit/65e13aaab5ba85c6c1e3d46d873f18ac004bd4c6))
- **http**: security response headers, opt-in, applied at boot ([`02ba74f`](https://github.com/petarzarkov/dunx/commit/02ba74f7032d2a90bc78168bdda9583edb5b7d8f))
- **core**: OpenTelemetry spans behind an always-bound Tracer ([`21f6a74`](https://github.com/petarzarkov/dunx/commit/21f6a74cc7c01a47d8a5523230ac91688cb3f346))

### Fixes

- **http**: address review on signed cookies ([`74bfc95`](https://github.com/petarzarkov/dunx/commit/74bfc959cb356c183b2b17683af4682789fa28df))
- **http**: address review on ETags ([`d833b9c`](https://github.com/petarzarkov/dunx/commit/d833b9c41ece88c76518e6e947692d37f6bf6293))
- **http**: address review on API versioning ([`a19b6c9`](https://github.com/petarzarkov/dunx/commit/a19b6c9f412a769e1ba51acb5da92d1127f217fd))
- **http**: validate csrf.trustedOrigins at construction ([`e2eb86e`](https://github.com/petarzarkov/dunx/commit/e2eb86e47c097e3b8f06bf3d85508f411a784564))
- **http**: address review on CSRF protection ([`593356e`](https://github.com/petarzarkov/dunx/commit/593356e41421ee6568d1364b8bfcad88d09f2024))
- **http**: address review on idempotency keys ([`2b1a4b7`](https://github.com/petarzarkov/dunx/commit/2b1a4b72f10b2f17bf6fe677653c31e60e7e9376))
- **http**: address review on security headers ([`293c7a3`](https://github.com/petarzarkov/dunx/commit/293c7a3368b3ddd76095e41ba1392b11c9203c7c))
- **infra**: address review on the OpenTelemetry spans ([`f0ec454`](https://github.com/petarzarkov/dunx/commit/f0ec45466e9c9de1fec39902c3624504872788a2))
- **infra/db**: a failed Bun.SQL query no longer surfaces as unhandled ([`627b254`](https://github.com/petarzarkov/dunx/commit/627b2548356786fb1f6a6d65528a920718b24874))

### Documentation

- **bun-apis**: a Bun.SQL query's then runs twice per await ([`17343c0`](https://github.com/petarzarkov/dunx/commit/17343c08b91bf559a8e78ba35aba4707f4a2ae86))
- address review comments on the docs review pass ([`18c6107`](https://github.com/petarzarkov/dunx/commit/18c61078981e2c3cdada3835c1bc2ebfd933da3c))
- correct samples and stale claims found in a full docs review ([`b0ffdf6`](https://github.com/petarzarkov/dunx/commit/b0ffdf6d85a4ab6cbfe818033f2b30f759dac3ad))

### Other changes

- **openapi**: read the asset bodies so close() cannot wait on them ([`cc5788e`](https://github.com/petarzarkov/dunx/commit/cc5788e253606396e8a6250267f5311bb0be9682))
- pull MinIO from Chainguard, pinned by digest ([`e9a84ec`](https://github.com/petarzarkov/dunx/commit/e9a84eca9dc32818dd1b0a9c82f8cc3aff4020bd))

## 3.9.6 - 2026-09-23

The Scalar explorer wears the dunx mark, not a stale Swagger icon

The Scalar page defaulted its favicon to `data:,`, which is no image, so a
browser that once showed Swagger UI at the same URL kept Swagger's cached
icon. It now defaults to the dunx mark as an inline SVG, and `favicon` still
takes a URL of your own or `false`.

The dashboard's bull-board page reads the same icon without loading the
400 KB page bundle to find it.

### Fixes

- **http**: generate the published favicon from internal/ui, typed string ([`77bbf7f`](https://github.com/petarzarkov/dunx/commit/77bbf7f3d1727553a3da6b86f8ec704a570d37ef))
- **openapi**: give the Scalar page the dunx mark instead of data:, ([`c1df502`](https://github.com/petarzarkov/dunx/commit/c1df5023d9f02235b292f5f590392284ca6b2cab))
- **release**: leave code spans, fences, link destinations and URLs alone ([`8913e1b`](https://github.com/petarzarkov/dunx/commit/8913e1b69a73b08de7733f3872db2647e1d2cb1c))
- **release**: keep decorators and scopes in the notes from mentioning accounts ([`4ba1e90`](https://github.com/petarzarkov/dunx/commit/4ba1e9015be419d18e3d7873c769973dd5c56006))

### Refactors

- **scripts**: draw the OG card mark from internal/ui's geometry ([`68906a5`](https://github.com/petarzarkov/dunx/commit/68906a58dbc6e5a4acef97ebb9e6d03c8f29af7e))

### Other changes

- **examples**: read symbols no other suite warms in the cache test ([`7d5e57c`](https://github.com/petarzarkov/dunx/commit/7d5e57cc2876c64a4f19d796aa705f57c5fe8a99))

## 3.9.5 - 2026-09-23

Pick inherited controller handlers with include and exclude

`@Controller(prefix, { include, exclude })` chooses which handlers a subclass
of a generic base controller serves, by method name. The filter is read off
the class, so OpenAPI, the dashboard and mcp, which never construct a
controller, agree with the server. A misspelt name is a compile error, and an
unknown key or a method that is not a route is a boot error.

`@dunx/transform` records an empty dependency list for a subclass whose own
constructor takes no parameters. Before, it inherited its base's record and
was handed arguments it never declared.

### Features

- **http**: pick inherited handlers with @Controller include and exclude ([`7b06a39`](https://github.com/petarzarkov/dunx/commit/7b06a39309de34bd77121c87435eec7edcf5b052))

### Fixes

- reject unknown @Controller filter keys, and match the constructor by kind ([`07d63ee`](https://github.com/petarzarkov/dunx/commit/07d63ee60ec3f29e8671e9e9d7a1c285610442d3))

## 3.9.4 - 2026-09-18

Named data sources, and one opened per tenant at runtime

`DbModule.forRoot(options, { name })` registers a second data source under
`dbOptions(name)`, `dbConnection(name)`, `dbHandle(name)` and `dbMetrics(name)`,
the shape `redisConnection(name)` and `httpClient(name)` already use. The handle
token is generic, so a repository's annotation keeps drizzle's schema inference.

`DbModule.forDataSources({ create }, As)` binds a `DataSources` pool for keys
only known at runtime, such as a database per tenant. It opens on first use,
bounds how many are live with LRU eviction, closes idle ones on a sweep, retries
a failed open rather than caching it, and closes everything on shutdown.
`use(key, work)` leases a data source so eviction cannot close it mid-query, and
resolution takes the key as an argument, so two tenants in flight cannot read
each other's rows.

`namedToken` in `@dunx/core` replaces the per-name token memoisation that redis,
the http client and the db module had each written.

Closes #160 and #161.

### Features

- **infra/db**: named data sources, and a pool keyed at runtime ([`4cc9dc2`](https://github.com/petarzarkov/dunx/commit/4cc9dc2299f54b9450f266307f469542a80a679b))

### Fixes

- **infra/db**: make pool admission atomic, and the review findings ([`a9933ca`](https://github.com/petarzarkov/dunx/commit/a9933ca57e3e72c041e9e263d61164d03463af2b))
- **docs**: the indexing defects Search Console reported ([`0d1ab76`](https://github.com/petarzarkov/dunx/commit/0d1ab76393c6fbfcc8b6ad11a87f6993f43d45d2))

### Other changes

- **queue**: wait on the job, not on the handler's own recorder ([`696c902`](https://github.com/petarzarkov/dunx/commit/696c9025c7f267372e6bc34843d03451132bc34e))

## 3.9.3 - 2026-09-15

A published package build, two copies of core caught at boot, and stricter MCP arguments

`@dunx/transform/build` publishes the build a dunx package needs, so an outside
author records constructor dependencies the way this repo does rather than
shipping classes nobody can inject. The guide for that is at
https://dunx.win/guide/publishing-a-package.

`AppFactory.create` refuses to boot on a second copy of `@dunx/core`, which
until now injected a contract with none of its methods and failed later in
whichever package asked for it. The missing-transform message names the three
things that actually cause it instead of blaming the preload.

`@dunx/mcp` rejects an argument the tool never declared, reads an explicit null
as the absent filter it means, and answers with structuredContent.

### Features

- **transform**: publish the package build, and a guide for publishing one ([`9175c38`](https://github.com/petarzarkov/dunx/commit/9175c3898e4e376d33f337ed8733910b63575567))

### Fixes

- **transform,docs**: resolve an exports entry by condition, not by key order ([`13b22e0`](https://github.com/petarzarkov/dunx/commit/13b22e0e927b4dcf0a5669be4c0f6ccb4b8ac25c))
- **mcp**: one error message shape, and absent means absent for undefined too ([`1ab20e8`](https://github.com/petarzarkov/dunx/commit/1ab20e88837ff0d3cd9041f4cd557ac30fd31b89))
- **core,transform**: the three review findings ([`b98731b`](https://github.com/petarzarkov/dunx/commit/b98731b157e10a3e1d0d8fa7607b6c5b001ad047))
- **transform**: read every shape an exports field can take ([`90736ed`](https://github.com/petarzarkov/dunx/commit/90736ed3060e2fa85c16154c8770a40d9a269264))
- **mcp**: hand run a record with the null key gone, and size the sweep honestly ([`37b9ab5`](https://github.com/petarzarkov/dunx/commit/37b9ab5060d97d6cce8a47fe9493348050262bd5))
- **mcp**: an integer argument, and arguments that are not an object ([`c54addf`](https://github.com/petarzarkov/dunx/commit/c54addf89b1c8da2412354ae147b66e8d12eef88))
- **mcp**: read an explicit null as the absent filter it means ([`6087611`](https://github.com/petarzarkov/dunx/commit/6087611d912b8c3575bce3fdf0e6a6b94a9d6094))
- **mcp**: regenerate the bundled corpus the guide edit invalidated ([`7c15c02`](https://github.com/petarzarkov/dunx/commit/7c15c02ec23293c0dc7fa919247f0e040958e199))
- **core,transform**: name the installed package, and fail on two copies of core ([`570e39d`](https://github.com/petarzarkov/dunx/commit/570e39d08f6bad113ca9f045a3c8513fd38dd7fd))
- **mcp**: reject an argument the tool never declared, and answer with structuredContent ([`5460a8d`](https://github.com/petarzarkov/dunx/commit/5460a8dd342625933884ad9d8b0fe67b990fc668))

### Documentation

- **notes**: spec a bench family for whether an agent can author a dunx app ([`a5aadcd`](https://github.com/petarzarkov/dunx/commit/a5aadcdbcd2a2a187f749ec8ea77ced1faa322e1))
- **guide**: the guide numbers in the prose, and what a timed-out delivery does ([`c0e2fc1`](https://github.com/petarzarkov/dunx/commit/c0e2fc12ce73fccaac3b6c5777c20e9fbb927756))
- **guide**: a Queues section holding bullmq and RabbitMQ, each fully documented ([`afd0aed`](https://github.com/petarzarkov/dunx/commit/afd0aedd999225cd4f3b263fdb54b81bde8f9c95))

## 3.9.2 - 2026-09-14

A .ts or .js configuration file, and the explorer out of its own document

`ConfigModule.forRoot({ files })` in `@dunx/core` took YAML, TOML and JSON. It
now also takes `.ts` and `.js`, imported rather than parsed, which Bun does
natively so it costs no dependency. The file is read from its default export:
one file, one configuration value, with nothing to guess about which export was
meant. A default export that is missing, `undefined` or `null` fails boot naming
the file, where an absent file is still skipped, because a file that exists and
resolves to nothing is a mistake and an absent overlay is a choice.

What this buys is the layering rather than type safety on its own. dunx has no
framework-wide config type, so a bare object literal in a `.ts` file is checked
against nothing and `satisfies AppConfig` is what makes tsc say anything. The
gain is that a code-shaped file takes its turn in the same ordered deep merge as
the yaml, under the environment, instead of being spread in by hand, and can
read `Bun.env` and import while it is there. `import()` caches per resolved path,
so vary a test's environment with `source`, which is spread over the files and
wins. `examples/full` uses it as its last layer.

**`@dunx/openapi` no longer documents its own mount.** `/docs` and
`/openapi.json` were discovered like any controller's routes and landed in
`paths`, so a generated client arrived with a `getDocs()` and a
`getOpenapiJson()` describing nothing the schemas cover. The page, the document
and the page's assets are all `@ApiHidden()` now. This changes the generated
document, so a committed `openapi.json` will show those two paths removed on the
next regeneration. Nothing about who may reach the routes changed: they stay
`@Public()` and `authorize` still gates them.

Closes #150. Closes #152.

### Features

- **core**: a .ts or .js config file, read from its default export ([`bb524ee`](https://github.com/petarzarkov/dunx/commit/bb524ee7b577d4b6fef3424433a38c93fbc740f1))

### Fixes

- **core**: trim the loader's comments back under the density cap ([`2bad084`](https://github.com/petarzarkov/dunx/commit/2bad084abe4e0cf2544b1a98abf03091bf4d314e))
- **core**: the review findings on the .ts config loader ([`47f3384`](https://github.com/petarzarkov/dunx/commit/47f33844804843603e61d8c2946433f18ea232cb))
- **openapi**: keep the explorer's own mount out of the document ([`9475411`](https://github.com/petarzarkov/dunx/commit/94754119390999fe5518fa515c364327ec580b61))

### Refactors

- **openapi**: one class-level @ApiHidden over three method-level ones ([`66fe39f`](https://github.com/petarzarkov/dunx/commit/66fe39fd246c140a7dbae6cbf55bbdbc9bdfb0d5))

## 3.9.1 - 2026-09-13

A degrading cache store, structured probe data, and no drain under test

Three gaps a `dunx-template` migration hit, in the two areas it touched.

`DegradingCacheStore` in `@dunx/infra/cache` wraps any store and answers misses
while the backend is unreachable, so a cached route costs latency instead of a 500. Only a connection error degrades, and only Bun's Redis one by default: a
serialisation failure is the app's bug and still throws, and a store on another
backend passes its own `degradable` or nothing degrades. It warns once per
outage rather than once per operation, and clears on the first success so the
next outage says so too. `probe()` does one real read, because `degraded` starts
optimistic and a fresh process would otherwise report a cache it has never
touched as healthy. `CacheModule.forRoot(init, { degrade: true })` is the coarse
opt-in; wrapping the L2 by hand is better for a tier, since
`TieredCacheStore.set` awaits L2 before L1 and wrapping from outside loses the
L1 promotion with it. The wrapper sits outside `MeteredCacheStore`, so a
swallowed failure is still counted as an error and the hit rate stays honest,
and a health probe reads from under the meter so it is not counted at all.

`ProbeResult.data` carries a check's facts as values beside the one line
`detail` already gave an operator, for what reads the report but not prose. The
shipped indicators had real numbers and rendered them into sentences: `memory`
now reports `rssBytes` and `maxRssBytes`, `disk` reports `totalBytes`,
`freeBytes` and `usedFraction`, and the round trips report `roundTripMs`. It
reaches `HEALTH_REPORT_SCHEMA` and the dashboard's own `ProbeReport` too.

`@dunx/testing` zeroes `HealthModule`'s shutdown drain. `Readiness` holds
shutdown for `drainDelayMs` so a load balancer notices the failing probe, and a
suite has neither a load balancer nor one app: at the five seconds a deployment
wants it exceeded Bun's default hook timeout once per file, as an unnamed hook
naming no line. `Readiness` itself is unchanged, so the drain means in
production exactly what it meant before. The override goes in ahead of the
caller's, so a suite testing the drain passes its own and wins.

### Features

- **http,infra,testing**: the three things the dunx-template migration hit ([`92b17a8`](https://github.com/petarzarkov/dunx/commit/92b17a8af47133c71e1d6172b6cafa1918116ad4))

### Fixes

- **infra**: the review findings, five of six ([`7c2bfde`](https://github.com/petarzarkov/dunx/commit/7c2bfde9e75d128ddcd91c59c6497dca80586a35))

## 3.9.0 - 2026-09-13

An email area with a transport seam, a renderer and a preview server

`@dunx/infra/email` is one `EmailTransport` contract, the four things every app
otherwise rewrites around it, and a preview server over `Bun.serve`. The provider
stays an optional peer on a subpath of its own, the way drizzle and bullmq
already do, so importing `@dunx/infra/email` needs neither `resend` nor
`nodemailer` nor `react`. `LogTransport` is the default, which is what lets an
app boot and a queue deliver a job on a machine with no credentials at all.

`EmailModule.forRoot` binds `EmailOptions`, `EmailTransport`, `TemplateRenderer`
and `EmailService`. The service owns the default sender, the per-second pacing a
provider cap needs, the retry policy around one send, and the rendering call.
`dryRun` routes to the log transport and leaves the configured one bound, so one
variable is the whole difference between an environment that delivers and one
that does not. Retries are off unless asked for: a provider that accepted a
message and then lost the response cannot be told apart from one that never saw
it, and the cost of guessing wrong is a second email in a real inbox.

`bunx dunx-email preview` lists the templates in a directory and renders one,
through the same `render` the runtime calls, so the preview cannot drift from
what arrives in an inbox. The `react-email` CLI serves that page by installing
Next.js, esbuild and socket.io; this is `Bun.serve`, `Bun.Glob` and `import()`,
and an edit shows up on the next request rather than the next restart.

Every recipient, the subject and every header are refused if they carry a newline
or anything else that would start a header nobody wrote. `EmailTransport` also
declares an optional `verify()`, filled by SMTP with nodemailer's own greeting
and AUTH check, so a health probe has something to ask of the third thing most
likely to be down in a deployment.

### Features

- **infra**: an email area with a transport seam, a renderer and a preview server ([`8716e15`](https://github.com/petarzarkov/dunx/commit/8716e1554a1cebc5ba769dff9f068d0e0198a5a1))

### Fixes

- **infra**: retries turned on by tuning a delay, and a verify seam while it is free ([`07f11fc`](https://github.com/petarzarkov/dunx/commit/07f11fc7679345316cf6d9df83c3d5db46af986a))
- **infra**: the CodeRabbit findings, seven of ten ([`12ea4c0`](https://github.com/petarzarkov/dunx/commit/12ea4c00f1b49c058bd09f8e92b7fdc46617df64))
- **infra**: what running dunx-email against real templates turned up ([`6b7289c`](https://github.com/petarzarkov/dunx/commit/6b7289c1920e87a9fccb252c76ee7e0d21abae01))
- **infra**: the deep review findings, five of them real defects ([`594bf6e`](https://github.com/petarzarkov/dunx/commit/594bf6ea803ffcca2fb3155d15316c5893424c54))

### Other changes

- **infra**: hold the /email peers to their own subpaths ([`ad14fc2`](https://github.com/petarzarkov/dunx/commit/ad14fc2bfead3a19cb5dfdb43dc51f29fff87076))

## 3.8.3 - 2026-09-13

Authorize on the explorer, broker and storage probes, and an ambient type that emitted a name

`OpenApiModule` takes an `authorize` callback. `DashboardModule` already had one,
so the two ops surfaces a dunx app exposes disagreed about who may see them, and
an app gating the second wrote a middleware restating the module's mount paths by
hand. `Authorize` lives in `@dunx/http` now, the lowest common owner, and covers
the document, the page and the page's assets from one decision. There is no
default and no boot warning on the openapi side: a public API's document is
published to be read.

`HealthModule` probes RabbitMQ and whatever `Storage` an app configured, which
were the two things most likely to be down in a deployment and the two nothing
asked about. `AmqpIndicator` takes an `AmqpConnection`, which grows a `ping()`;
`StorageIndicator` takes a `Storage` and one `exists()`. `RoundTripIndicator` is
the shared body all three share, exported, so a custom probe with a `ping()` is a
name rather than a fourth copy.

`@dunx/transform` no longer emits a name with no runtime binding. A constructor
parameter typed by a name the file neither imports nor declares is ambient, and
with no type checker `ErrorOptions` and `URL` read the same - a lib interface
that erases and a lib class that is a usable token. The first produced a thunk
that threw `ReferenceError`, which is neither the injection nor the boot error
naming the parameter. It is guarded with `typeof` at resolution time, and a
qualified name is checked past its root as well, since an absent member is
`undefined` and `isUnresolved` rejects that.

Also: `gate()` admitted anything that was not exactly `true` or `false`.

**A patch rather than the minor the range derives, stated outright rather than
computed.** Two of these are additive API, which semver calls a minor; the
version is set by hand and this note is where that is on the record. Nothing is
removed or changed, so an app on `^3.8.2` takes it either way.

### Features

- **http**: probe the broker and the object store, from one round-trip base ([`761b002`](https://github.com/petarzarkov/dunx/commit/761b002b94b3ea184e830ef44fd184df2a7d6a4a))
- **openapi**: authorize on OpenApiModule, so the explorer gates like the dashboard ([`263ea18`](https://github.com/petarzarkov/dunx/commit/263ea18e9c0965e64fa5a83937e5e6ca5ca2f84e))

### Fixes

- **transform**: three ways boundNames claimed a name the runtime does not bind ([`e9f04ad`](https://github.com/petarzarkov/dunx/commit/e9f04adc193045944ac851914a893b772f71db68))
- **transform**: an ambient type annotation emitted a name with no runtime binding ([`13febd7`](https://github.com/petarzarkov/dunx/commit/13febd71aa7f91200ccf71c52d129b5375cab4a6))
- **http**: gate() admitted anything that was not exactly true or false ([`504be56`](https://github.com/petarzarkov/dunx/commit/504be56f63b491bf26ba36162330d67eaf85dd63))

### Other changes

- regenerate the corpus and trim comments back under budget ([`4bd4600`](https://github.com/petarzarkov/dunx/commit/4bd460025e2d181bab39207d8559b4bcc1c66912))
- **infra**: prove the ping leaves the connection open, rather than assert around it ([`6825ab4`](https://github.com/petarzarkov/dunx/commit/6825ab4f9481b4be48f1bec91acf07507b315a6e))
- **example**: a polling test could never spend its own poll window ([`57222d7`](https://github.com/petarzarkov/dunx/commit/57222d72f43869b911db3a6cfb1644b9b0ebc94c))

## 3.8.2 - 2026-09-13

Two seams a consumer reached into /internal for, and a storage error naming the bundler

`@dunx/http` gains `RelayPublisher` and `SocketObserver`, which are the supported
shapes of two things an app could previously only do by importing from
`@dunx/http/internal` - a subpath 3.3.0 narrowed to what the framework's own
packages use, with no stability promise on it either way.

`RelayPublisher` is the publish half of `PubSub` for a process with no server. A
queue worker or a forked job child has no `Bun.serve` for the local fan-out, so
putting a frame on the relay meant encoding the wire format by hand against a
format this package owns. `WsRelayModule` binds it, on a channel its new second
argument names, so it is a constructor parameter rather than an import. It never
throws: a job handler that failed on a frame would be retried and repeat its side
effects.

`SocketObserver` is a `SocketMiddleware` base for one that only wants the
outcome. A gateway handler may return a value or a promise, so such a middleware
has to catch a throw, hook a rejection and rethrow both, and getting it wrong
swallows a failure silently. `settled` takes a discriminated `SocketOutcome`
rather than an `error` that is `undefined` on success, because a handler may
`throw undefined`; an observer that throws cannot change the outcome it watched.

`@dunx/infra` stops reporting the name its bundler emitted. `StorageError` set
`this.name` from `new.target.name`, and the bundler renames a class whose name
collides in a shared chunk, so 3.8.1 shipped `FileNotFoundError` as
`FileNotFoundError2`. Each subpath is its own bundle, so `instanceof` is false
across one and `error.name` is what a call site matches - a consumer failing a
job unrecoverably on that name retried it six times instead. Every class writes
its own name as a literal now, and `StorageError`'s constructor is unchanged.

### Features

- **http**: RelayPublisher and SocketObserver, the two seams an app reached into /internal for ([`279669d`](https://github.com/petarzarkov/dunx/commit/279669d26ebe05c91d40e2e007b8028d9de455b3))
- **example**: panels for the five capabilities the demo had no button for ([`ef2b1f4`](https://github.com/petarzarkov/dunx/commit/ef2b1f4768cffd475c57194c48a522976721a85c))
- **docs**: three cards for the surface the six were written before ([`4600065`](https://github.com/petarzarkov/dunx/commit/460006561bf17a424b12358a350c84c0ab0f0098))

### Fixes

- **http**: the review findings, four of them real defects ([`3ba050d`](https://github.com/petarzarkov/dunx/commit/3ba050db547faf214d028a21d413645c80f9ff25))
- **infra**: a storage error reported the name the bundler emitted, not its own ([`dac2e84`](https://github.com/petarzarkov/dunx/commit/dac2e8438234192db5a5da60afecb7a93c96a277))
- **docs**: say what the transform's placement actually depends on, and scope a test ([`f95118a`](https://github.com/petarzarkov/dunx/commit/f95118aa89839288125d193edf7226b620c4cff1))
- **docs**: count the packages and the examples rather than spelling them out ([`887d020`](https://github.com/petarzarkov/dunx/commit/887d020f0330c86cd8e37f7781b4ed546618b34e))

### Refactors

- **scripts**: one repo root and one manifest type, not twelve and five ([`8a1b1c6`](https://github.com/petarzarkov/dunx/commit/8a1b1c65d19b49fcdad1ad0a074c35f2918a632e))
- **ui**: delete the symbols the API explorer took with it ([`04c0cdd`](https://github.com/petarzarkov/dunx/commit/04c0cddefd8103e7d30b569f56b0b1f296799684))

### Documentation

- delete the records of delivered work, and correct what went stale ([`64c3e3d`](https://github.com/petarzarkov/dunx/commit/64c3e3dba2ef098c616adb02e2464070708896fd))
- cut CLAUDE.md to an index, and keep the reasoning where it costs nothing ([`77d96c1`](https://github.com/petarzarkov/dunx/commit/77d96c120571d84a62cef9b005a7235cddec5aab))
- rows for what the table skipped, and how to ship one file ([`a7a15c9`](https://github.com/petarzarkov/dunx/commit/a7a15c9f462a4f7d397a8cb8e146553728b86304))
- **example**: correct what mem_limit does on the demo host ([`1db93ba`](https://github.com/petarzarkov/dunx/commit/1db93bad255b6528e8874b68049ebf6748a0a1a7))

### Other changes

- move every action to its current major ([`6639372`](https://github.com/petarzarkov/dunx/commit/6639372a9f95522c17b67b7d4b311ea9347a7d05))
- one declaration for the scaffolding eleven suites had each written ([`d74aa37`](https://github.com/petarzarkov/dunx/commit/d74aa375520ddd7ca8b94307b3afc1f17c1bf523))
- ask for the review and the preview, and grant the reaction its endpoint ([`939f9db`](https://github.com/petarzarkov/dunx/commit/939f9dbf18ac4c352a8f090973d9ddd69c6456b5))
- deploy the site preview when asked for it, not on every push ([`b5271c5`](https://github.com/petarzarkov/dunx/commit/b5271c51b64b5444693111b593ea83287e16250f))
- rm kofi from funding ([`388cc6a`](https://github.com/petarzarkov/dunx/commit/388cc6af907e60f71921085cef64a93338aca7e3))
- use OG sizes in entry server ([`898041a`](https://github.com/petarzarkov/dunx/commit/898041aa3d9a299e2f58c62ce242fc5a8e0e2605))
- gate Rules 1 and 4 rather than asking a reader to adjudicate them ([`93075ab`](https://github.com/petarzarkov/dunx/commit/93075ab7a75973f5bd52faef4844d6b92131e1a7))
- drop the lint and typecheck hook that ran after every edit ([`695cbc8`](https://github.com/petarzarkov/dunx/commit/695cbc88dd85303d989efd9ab7367f97333479af))

## 3.8.1 - 2026-09-13

Default the AMQP credentials and bound a publish

An AMQP url naming a host but no user authenticated as user '' with a blank
password, which RabbitMQ refuses: `rabbitmq-client` reads both out of a url
string with no fallback of its own, so omitting the variable worked where
naming a host did not. The spec's defaults are filled in now.

A publish to an unreachable broker settled in neither direction, because the
library retries the reconnect rather than failing, so a route publishing inside
a request held that request open. `publishTimeoutMs` bounds the wait.

The drain warning read its queue name off a consumer the broker had never set
up, so the one case it fires in printed no name at all.

### Features

- **example**: a message broker panel on the demo landing page ([`d04beb7`](https://github.com/petarzarkov/dunx/commit/d04beb750a667beaf1b165d22ea7a24611abadf0))

### Fixes

- **infra**: refuse a publishTimeoutMs that is not a positive number ([`5887415`](https://github.com/petarzarkov/dunx/commit/5887415de6d1826af63724422154dd681e61a112))
- **example**: assert the broker tour from the tour, and uncache the cache demo ([`4098626`](https://github.com/petarzarkov/dunx/commit/4098626596614d262c9a51f1ebf8205d42faff61))
- **infra**: fill in the AMQP credentials a url omits, and bound a publish ([`31b42b0`](https://github.com/petarzarkov/dunx/commit/31b42b0f0827d418ced94ce2594a39f2032f1ecb))
- **example**: pull the service images from the first registry that answers ([`4224abb`](https://github.com/petarzarkov/dunx/commit/4224abb713222afcb9c6c9e7a77409dad0d54049))

### Refactors

- move the registry fallback into scripts, where a second caller reaches it ([`4b5af28`](https://github.com/petarzarkov/dunx/commit/4b5af281c82de4068148922bd23cbd357cfbb6fc))

### Documentation

- **example**: say which registry the demo compose actually reaches ([`ff90b08`](https://github.com/petarzarkov/dunx/commit/ff90b083b29ef3d12ba57c17c33dd78c03cab7b5))

## 3.8.0 - 2026-09-13

RabbitMQ behind @dunx/infra/amqp, cache metrics, and a pagination subpath without drizzle

`@dunx/infra` gains `/amqp`: RabbitMQ over `rabbitmq-client`, an optional peer.
`@AmqpHandler({ queue, exchange, routingKey })` marks a method and discovery walks
the prototype chains of the classes the modules already declare, so there is no
class decorator and no registry. `AmqpPublisher` stamps the scope's `traceparent`
and `tracestate` into the message headers and `AmqpDispatcher` continues that trace
with a span of its own, so a trace crosses the broker. Every close is bounded, and
`AmqpConnection.onShutdown` destroys the socket afterwards either way, so a SIGTERM
against an absent broker exits.

`@dunx/infra/cache` gains metrics: hits, misses, errors and a latency histogram per
operation, with a Cache half added to the dashboard Stats panel. A tiered promote no
longer puts a deleted value back, single-flight counts the reads in flight rather
than whether one is, and `MeteredCacheStore` lets a caller reach the store it wraps.

`@dunx/infra/pagination/cursor` is the half of pagination that needs no database, for
an app paginating something that is not a drizzle table. `paginate` imports drizzle
at module scope, so the root barrel does not resolve without the optional peer.

`@dunx/core` gains `parseTraceparent` and `formatTraceparent`, moved down from
`@dunx/http` next to the `RequestFields` they fill.

`@dunx/http` serves three server-sent-events frames the spec dispatches and dunx did
not, bounds an SSE producer and hands it a disconnect signal, and merges response
headers by name. Each RPC now gets its own metrics series rather than sharing one.
Preflight and rate limiting apply per claimed path, and Swagger options are escaped.

`@dunx/infra` also consolidates five hand-rolled bounded closes into one helper, and
records why a close is bounded by a race where `ResiliencePolicy` uses an
`AbortSignal`: a signal where the operation takes one, a race where it does not.

### Features

- **example**: exercise @dunx/infra/amqp end to end, and document it ([`7738286`](https://github.com/petarzarkov/dunx/commit/7738286e1804784e096d4325a10f95cc3bbc8fd9))
- **infra**: RabbitMQ over rabbitmq-client, behind @dunx/infra/amqp ([`a8c2bd7`](https://github.com/petarzarkov/dunx/commit/a8c2bd7d189e21b289b55534b0020f1206b70780))
- **core**: move the traceparent format and parse down from @dunx/http ([`c432d47`](https://github.com/petarzarkov/dunx/commit/c432d47b6f38e5a435bcccbf4304b5cef728ac2a))
- **infra**: add cache metrics, and a Cache half to the Stats panel ([`14e0921`](https://github.com/petarzarkov/dunx/commit/14e0921403e44c465db51b98d387ee87cd7b13c5))
- **infra**: a pagination subpath that needs no drizzle ([`9dd6b05`](https://github.com/petarzarkov/dunx/commit/9dd6b050aad6180f460842d685bb6ca16d67d039))
- **example**: a landing panel for the two API explorers ([`fe10754`](https://github.com/petarzarkov/dunx/commit/fe10754b8c35d31a07e9a1bc3920bc4273317c0c))

### Fixes

- **infra**: assert the timer clear, and correct what an unsignalled close does ([`f6a2c99`](https://github.com/petarzarkov/dunx/commit/f6a2c99d7cbdc1651d765620b97d064e99ac5c97))
- **infra**: close the full-review round on the AMQP subpath ([`dced44c`](https://github.com/petarzarkov/dunx/commit/dced44c37371be0298b790a041cb4697ed4c2a6d))
- **infra**: close the second review round on the AMQP subpath ([`058e2fd`](https://github.com/petarzarkov/dunx/commit/058e2fd01b10bf089054c53b95cc242d31668217))
- **infra**: close the review round on the AMQP subpath ([`b2ecbe4`](https://github.com/petarzarkov/dunx/commit/b2ecbe40c25957a5728f4c3f1861c7cef3104b61))
- **infra**: let a caller reach the store MeteredCacheStore wraps ([`75f293b`](https://github.com/petarzarkov/dunx/commit/75f293b3aec0a55c8aa1bdf83af94b887933aaf4))
- **http**: give each RPC its own metrics series ([`6ce2125`](https://github.com/petarzarkov/dunx/commit/6ce2125a87b0d51e838c41704b10b3d4e9499417))
- close the tail of the post-release audit ([`4f91917`](https://github.com/petarzarkov/dunx/commit/4f919175c68a23f8d4bfcef6ab06a15fa2c392f8))
- **http**: bound an SSE producer, give it a disconnect signal, and merge headers by name ([`ea5ff86`](https://github.com/petarzarkov/dunx/commit/ea5ff86ff8c73386813b372c44e862acefd8c508))
- **infra**: count the reads in flight, not whether one is ([`f39b084`](https://github.com/petarzarkov/dunx/commit/f39b0848dd797f75684cbfd96a262dd01331c6b7))
- **infra**: stop a tiered promote putting a deleted value back ([`532e88b`](https://github.com/petarzarkov/dunx/commit/532e88b2c949b6dce80a10651af645b98a48b345))
- **http**: three server-sent-events frames the spec dispatches and dunx did not ([`65a01f5`](https://github.com/petarzarkov/dunx/commit/65a01f579e0d040bffaf1b8bf86e5d354c2fd4dc))
- **http**: preflight and rate limit a claimed path per path, and escape swagger options ([`f008636`](https://github.com/petarzarkov/dunx/commit/f00863682cf2122fc611d3113aee2626916e1b9a))

### Refactors

- **infra**: one bounded close for the five that had written it ([`45964b5`](https://github.com/petarzarkov/dunx/commit/45964b563801b0f06455dfe7b80241e00565f52f))

### Documentation

- **guide**: make the cache sample payload add up ([`bf1557e`](https://github.com/petarzarkov/dunx/commit/bf1557ee0759a67b8bbad6b9cfe2a372cb8b170d))
- record the transpiler-cache trap, and why the retry binding is outer ([`6d59642`](https://github.com/petarzarkov/dunx/commit/6d59642086831a801a1f90d57fc6ccd5903d978e))
- reconcile the docs with what 3.7.0 actually ships ([`85daa16`](https://github.com/petarzarkov/dunx/commit/85daa167210b0ef2f734184c875c82516ccb983b))

### Other changes

- **example**: narrate the rpc metrics series in the tour ([`cabd99f`](https://github.com/petarzarkov/dunx/commit/cabd99f3bf619eb3e9eef6b4bc2c3da496f38a1e))
- say why the trusted script is missing rather than failing on Module not found ([`8bdb7e2`](https://github.com/petarzarkov/dunx/commit/8bdb7e227ff4d0d81d0451e332d9eabcb888a349))
- stop the deep review trusting the pull request it is reviewing ([`ffdb0a6`](https://github.com/petarzarkov/dunx/commit/ffdb0a6d551f41a3ad227855f8945073899e0d7c))
- drop dunxonu as a code owner ([`023a6d1`](https://github.com/petarzarkov/dunx/commit/023a6d11aa43d3076477abe855f8447b9ce8693e))
- page the file list correctly, which it never did ([`b00b0e5`](https://github.com/petarzarkov/dunx/commit/b00b0e5946793e5fbc1ad0f6b1e3294c9bb584f2))
- act on the four findings from the deep review of itself ([`9bfbe31`](https://github.com/petarzarkov/dunx/commit/9bfbe31da8c12c195ef362593fcd8bd50b45f502))
- fix the two things the deep review found in itself ([`0b335d6`](https://github.com/petarzarkov/dunx/commit/0b335d66b415873bc373a1c2e8b06d0ce3dbe7e3))
- bring back the Claude review, on request only ([`1b1dad6`](https://github.com/petarzarkov/dunx/commit/1b1dad66604395b06dc4fdd973a0484f6b5f20fe))
- drop the Cerebras routes, which answer 402 ([`721d8cf`](https://github.com/petarzarkov/dunx/commit/721d8cfda72bf1a41ae1010c006e374cfef4d58b))
- take v1.3.0, which reviews the code rather than the patch ([`3546444`](https://github.com/petarzarkov/dunx/commit/354644455056d75ee1ca81f7e7a1e2c121c0a8f1))
- take v1.2.3, so the em dash ban binds dunxonu's own replies ([`22a8cb8`](https://github.com/petarzarkov/dunx/commit/22a8cb8bb98a3c5bdac88f8d6ccbb333b1610239))
- take v1.2.2, which shows a thread mention the question ([`a371ced`](https://github.com/petarzarkov/dunx/commit/a371ced63be2122c969b68402eefeee5d9fec8b0))
- use the model ids the providers actually serve ([`65ce9b9`](https://github.com/petarzarkov/dunx/commit/65ce9b9a89ed255ce6b134c724a0f0b203c6841d))
- drop the dead Pro route, and take the mention prompt fix ([`026afa1`](https://github.com/petarzarkov/dunx/commit/026afa13b27a7630735750c5bf412e0d71056344))
- give mentions and replies a slower, more careful model list ([`a23cac7`](https://github.com/petarzarkov/dunx/commit/a23cac718a2d4b36ad7a99eb1c440d5156d5a9df))
- drop post-review.ts, and order the routes by latency ([`d42f3d1`](https://github.com/petarzarkov/dunx/commit/d42f3d1a3596b1956c42fbc88a9e2fc2723fdd78))
- tell the reviewer the em dash rule binds its own prose too ([`4207bfb`](https://github.com/petarzarkov/dunx/commit/4207bfb60a2808f83e44adde6ae5cc725ca3ab26))
- answer mentions too, so nothing the old workflows did is dropped ([`293443e`](https://github.com/petarzarkov/dunx/commit/293443e24fd40f4196dd0d97b5aab004e93a27ec))
- split the concurrency group by event, and use model ids that exist ([`4c63e3a`](https://github.com/petarzarkov/dunx/commit/4c63e3a4f50f4ab5a083f9889db0a1ec7b82bc50))
- review pull requests with fast-code-review ([`e22842f`](https://github.com/petarzarkov/dunx/commit/e22842fb8bd8a0b5ec4aa35aba2a6775398d4383))

## 3.7.0 - 2026-09-12

An event bus, server-sent events, Connect RPC and pluggable OpenAPI renderers

`@dunx/core` gains an `EventBus` over `EventTarget`: publish a class, subscribe with
`@OnEvent`, and `await emit()` settles every handler's own promise. Subscriptions are
wired in a new `onBeforeInit` phase, so they are in place before the first `onInit`
whatever the module import order.

`@dunx/http` gains server-sent events behind `@Sse` and `SseStream`, and serves
Connect and gRPC-Web behind a new `@dunx/http/connect` subpath, on the port
`Bun.serve` already has and through the middleware chain the app already has. Both
clear Bun's idle deadline for a response that idles by design, and an RPC path is
rate limited like a route rather than skipped as an unmatched one. `Compression` no
longer buffers an endless stream.

`@dunx/openapi` takes a `renderer`. **This is a breaking change** shipping in a minor
by choice: `swagger-ui-dist` is now an optional peer rather than a dependency, the
UI lives behind `@dunx/openapi/swagger` and `@dunx/openapi/scalar`, and the
`ui` option and fifteen Swagger-specific root exports are gone. An app upgrading
adds the peer it wants and passes a renderer; one that passes none serves
`openapi.json` and no page. Scalar is the second renderer, and `examples/full`
serves both, Swagger UI at `/api/docs` and Scalar at `/api/reference`.

### Breaking changes

- **openapi**: split the documentation UI into optional subpaths ([`94eb230`](https://github.com/petarzarkov/dunx/commit/94eb2305998a595c6f25cf75b107d949a8ca5751))

### Features

- **http**: serve Connect and gRPC-Web behind @dunx/http/connect ([`048997a`](https://github.com/petarzarkov/dunx/commit/048997a2385f452099dae480ae48125458a58e9f))
- **http**: @Sse and SseStream, server-sent events over Bun's own streams ([`254aacb`](https://github.com/petarzarkov/dunx/commit/254aacb231f2457ec9e62000d17303e2f74e558e))
- **core**: an application EventBus over EventTarget ([`93ac211`](https://github.com/petarzarkov/dunx/commit/93ac211f05e3b73eb9e2d9a271cfff770eab462a))

### Fixes

- **openapi**: evict a synchronous render failure, and rebase onto main ([`09f87c6`](https://github.com/petarzarkov/dunx/commit/09f87c694c3ee9e96c863e39d324fa6ccc5f1b99))
- **openapi**: cache the render promise, not the rendered page ([`0b9695d`](https://github.com/petarzarkov/dunx/commit/0b9695de75d3655b8bb3f7d10dea4fcdd365ee3f))
- **http**: rate limit a claimed path, and stop a route shadowing an RPC ([`696779e`](https://github.com/petarzarkov/dunx/commit/696779ea93829ac041418f83522fdf49c3a04606))
- **http**: keep a streaming RPC alive past Bun's idle timeout ([`520cc59`](https://github.com/petarzarkov/dunx/commit/520cc590679993d9ff30e759ade33f01c490c740))
- **http**: hold an event stream open past Bun's idle timeout ([`a8b2766`](https://github.com/petarzarkov/dunx/commit/a8b27666df89fecda265958164040384f06d988b))
- **http**: stop Compression buffering an endless event stream ([`87adfca`](https://github.com/petarzarkov/dunx/commit/87adfca6997d3349e279701b85ecf50364e0be82))
- **core**: guard the thenable probe, and say what EventDispatch.event is ([`710afc4`](https://github.com/petarzarkov/dunx/commit/710afc461c1457832747ba645d54e1f1c90badbb))
- **core**: close the second review round on the event bus ([`c936b64`](https://github.com/petarzarkov/dunx/commit/c936b646c04008102ea5a9764604ab6fdb8175a1))
- **core**: wire event handlers before the first onInit, from the review ([`e5813e4`](https://github.com/petarzarkov/dunx/commit/e5813e407ff86c81c32306ca7fa6685565cd7560))

### Refactors

- **http**: drop ServerRef, and close the rest of the review ([`a6d45ad`](https://github.com/petarzarkov/dunx/commit/a6d45addf2143b4462b75acdce4b32b0e9af6e02))
- **http**: clear the idle deadline from the route table, not a registry ([`d197d9c`](https://github.com/petarzarkov/dunx/commit/d197d9c8d53c6ebef86c5441c86992fc1954da33))

### Documentation

- **openapi**: trim the explorer comments back under the density budget ([`e7330c5`](https://github.com/petarzarkov/dunx/commit/e7330c5ae86e046d27e3eae058285bd7627c5a22))
- **bun-apis**: idleTimeout severs on a 4 second timer, not on the body read ([`40adc30`](https://github.com/petarzarkov/dunx/commit/40adc30e590303e3770249cb11e05fdd9e1fe93c))
- **http**: trim the SSE comments under the group density budget ([`a7f4ae0`](https://github.com/petarzarkov/dunx/commit/a7f4ae003bf27c183bbce822c42531681b1a7cec))
- **core**: trim the event bus comments back under the density budget ([`b4fd40f`](https://github.com/petarzarkov/dunx/commit/b4fd40f1f295fbbb46f2ba4cd4b690cb5cc713f2))
- **bun-apis**: the cache override is also the workaround for the stale model ([`1cd2cc6`](https://github.com/petarzarkov/dunx/commit/1cd2cc6b92c136ee47477b0fe02f25c284970850))
- **bun-apis**: record the content-keyed transpiler cache, and what it did not do ([`a0ba4c5`](https://github.com/petarzarkov/dunx/commit/a0ba4c5833e53d45e83222665aa341d4477eaccf))

### Other changes

- **mcp**: regenerate the corpus after the rebase onto main ([`fe2e313`](https://github.com/petarzarkov/dunx/commit/fe2e3133549f3e7ecc8a88f1e3e84d6ae7c6ff5f))
- **example**: give the tour's boot hook a budget it can hold ([`d905683`](https://github.com/petarzarkov/dunx/commit/d905683807bc8a001d79d6cd1fda2e95a462d310))

## 3.6.0 - 2026-09-12

Config files, ResiliencePolicy, a cache subpath, and queue metrics

`@dunx/core` reads configuration from YAML, TOML and JSON files alongside the env
source it already had, and gains `ResiliencePolicy`: timeout, retry, backoff,
jitter and fallback around a single operation.

`@dunx/infra` gains a `./cache` subpath with memory, redis and tiered stores, and
reports queue and Redis metrics behind a metrics flag.

### Features

- **core**: ResiliencePolicy - timeout, retry, backoff, jitter, fallback ([`300e7ac`](https://github.com/petarzarkov/dunx/commit/300e7ac38c2a1b45dda2b4b33c5c0ef9af83b1c7))
- **infra**: queue and Redis metrics, behind a metrics flag ([`9779424`](https://github.com/petarzarkov/dunx/commit/9779424dcdb1d49e5021b9cc5a4822c1067eedfe))
- **infra**: add a cache subpath with memory, redis and tiered stores ([`fa7498b`](https://github.com/petarzarkov/dunx/commit/fa7498b59ae39703fa83379d00dcb07f72327617))
- **core**: read config from YAML, TOML and JSON files ([`f0a441a`](https://github.com/petarzarkov/dunx/commit/f0a441a6c4e30717daf7122a198fee904fe3453d))
- **bench**: retake the run on Node 24.21.0, the current LTS ([`9dd8e9d`](https://github.com/petarzarkov/dunx/commit/9dd8e9d5f8bb607150c94ffd20cd3ca104a8af2b))
- **docs**: memory and CPU columns on the benchmark page ([`34ebaf2`](https://github.com/petarzarkov/dunx/commit/34ebaf243524315cd009487155df640b3a0686d4))
- **bench**: the measured run, with the io scenario and resource columns ([`a570b71`](https://github.com/petarzarkov/dunx/commit/a570b7175f99c832b494f7bc9a83b59ae5537c5d))
- **bench**: an io scenario across all 20 subjects, plus memory and CPU ([`c1d9f3d`](https://github.com/petarzarkov/dunx/commit/c1d9f3dda19534019f38d4ad0ffabaa16d661cc0))

### Fixes

- **ci**: pull MinIO from quay.io, pinned ([`ff3b457`](https://github.com/petarzarkov/dunx/commit/ff3b457b8629e637b9378285322c825eb3763934))
- **core**: scope the retry catch to the operation alone ([`f18268a`](https://github.com/petarzarkov/dunx/commit/f18268a2291b93d8f61cfedf6eccd3bdd3c83757))
- **example**: build the resilience suite's config through configModule ([`1ba1f3c`](https://github.com/petarzarkov/dunx/commit/1ba1f3cdafa6ba03711d13ad4b03a49a0b8a4502))
- **infra**: give a WorkerFactory dispatcher the container's QueueMetrics ([`8fb5555`](https://github.com/petarzarkov/dunx/commit/8fb555563a9689ab234d61a0df98f9278e202df8))
- **infra**: reject non-finite cache bounds, let a mutation beat a loader ([`846f80a`](https://github.com/petarzarkov/dunx/commit/846f80a684677bba489f585db90671477a35b3cf))
- **core**: strip **proto** inside array elements too ([`86e2b1e`](https://github.com/petarzarkov/dunx/commit/86e2b1e9152bb9ea2ec4ef1d8e4fc25da394ac62))
- **core**: thread the attempt signal, and share the delay ceiling ([`b9cc5a3`](https://github.com/petarzarkov/dunx/commit/b9cc5a3465ba0e15c318d73b45a601a1e02700b8))
- **infra**: cap the Redis metric series, from one declaration ([`d66e12f`](https://github.com/petarzarkov/dunx/commit/d66e12fd78da849b10de038d82d92204a3d0a569))
- **core**: skip an empty config file in every format ([`37d05af`](https://github.com/petarzarkov/dunx/commit/37d05af34125e75c79091b5ab79f007b6dccc403))
- **core**: merge a TOML date instead of collapsing it to {} ([`7219a77`](https://github.com/petarzarkov/dunx/commit/7219a77bb86216cf43ba566c03bfa986bcfd611b))
- **core**: close six findings from the config files review ([`4036da4`](https://github.com/petarzarkov/dunx/commit/4036da472c92e61dd06c6554c5f63445e75239bc))
- **infra**: gate the containment check on a backslash as well ([`e02cb21`](https://github.com/petarzarkov/dunx/commit/e02cb2190424b57d7721eff471d37697c3b4e0b9))
- **infra**: settle glob containment with checkWithin, and check what a scan produced ([`38e82e2`](https://github.com/petarzarkov/dunx/commit/38e82e2762b09fc550d9072179a658158757e040))
- **infra**: contain a list glob inside the storage root ([`6033e10`](https://github.com/petarzarkov/dunx/commit/6033e10190c85c5cb73e85b2444ae7726575b029))
- **dashboard**: apply commands:false to bull-board's adapters, not its uiConfig ([`e1b4eeb`](https://github.com/petarzarkov/dunx/commit/e1b4eeb9937d9c29b803f1aaaa9a695b57a6eb1f))
- **review**: widen the scope when a compare result may be truncated ([`0cf4264`](https://github.com/petarzarkov/dunx/commit/0cf42640f7903e227b9d2d4dd8c5667ecbf1798c))
- **review**: scope a re-review to what changed, so a pull request can converge ([`077c44f`](https://github.com/petarzarkov/dunx/commit/077c44f1896ac7b208d1451d439aee0d99a3571b))
- **bench**: third review round, and stop the 500-rejection bug being writable ([`f6e7ac5`](https://github.com/petarzarkov/dunx/commit/f6e7ac5b84a8c3b4f0619b8d234548305156e76f))
- **bench**: second review round, including one edit that silently did not apply ([`37bf430`](https://github.com/petarzarkov/dunx/commit/37bf4301d9091c9715c1145845a7a64aa0dd8a9e))
- **bench**: judge a row's failures as a rate, not a count ([`204f05a`](https://github.com/petarzarkov/dunx/commit/204f05a837187ab5d9bdfc33b66f527189b922a2))
- **bench**: address review, and one wrong claim the review found ([`c3e413c`](https://github.com/petarzarkov/dunx/commit/c3e413cb7037550402f177d8304f9cfff11b8e51))

### Performance

- **infra**: charge the per-entry containment check only to a pattern that expands ([`77f6b8f`](https://github.com/petarzarkov/dunx/commit/77f6b8f0fd386008df17a81dba4f3f55f290c423))

### Refactors

- **bench**: one row shape for the io contract ([`85e4f36`](https://github.com/petarzarkov/dunx/commit/85e4f36e79ba96fd096cac4ddc23dfbb46dac39a))

### Documentation

- **transform**: drop the field record the transform never wrote ([`844d20f`](https://github.com/petarzarkov/dunx/commit/844d20f50c78e459c2d6bf9fe2257b6584680a21))
- commit the re-measured OpenTelemetry note, and re-probe it on 1.4.2 ([`fd174ef`](https://github.com/petarzarkov/dunx/commit/fd174efaf972233a9bcbad17dc7c98c7f3a35900))
- correct the swagger-ui-dist peer claim, record Bun.YAML ([`21507eb`](https://github.com/petarzarkov/dunx/commit/21507eb290ea3a1475f9cef4ec8eda9e55bf08f5))
- correct the swagger-ui-dist peer claim, record Bun.YAML ([`5fa8e29`](https://github.com/petarzarkov/dunx/commit/5fa8e297304a461a148911f20ad3add3ded7985b))
- **bun-apis**: record what Bun.Glob.scan does with a pattern that leaves cwd ([`f2c122e`](https://github.com/petarzarkov/dunx/commit/f2c122edc3f2c37f41e85f544bc3c0dc44166414))
- **guide**: scope the io conclusion, and say what memory is measured ([`416746e`](https://github.com/petarzarkov/dunx/commit/416746e727e62fb499eadf14614d66dd09a7e45b))
- fix a broken sentence, a stale claim, and two the io row contradicted ([`69e9f06`](https://github.com/petarzarkov/dunx/commit/69e9f0687738397fdcda726e4a55ae9b57e8d7af))
- refresh the guide's figures and say which milestone each table measures ([`8689cb3`](https://github.com/petarzarkov/dunx/commit/8689cb3de66304cf871f1dd1dec76d3638cc886c))
- **architecture**: split the boot cost by column, and measure oxc-parser alone ([`238e883`](https://github.com/petarzarkov/dunx/commit/238e883c111091036312b37d10b7013dc97929ce))
- **architecture**: attribute the boot cost, which was never split ([`f6d8ea6`](https://github.com/petarzarkov/dunx/commit/f6d8ea6969910bd2add50fabd52e5fd8c017fd8b))

### Other changes

- **mcp**: regenerate the corpus after the config review fixes ([`2b9eabc`](https://github.com/petarzarkov/dunx/commit/2b9eabcfacf1841a9dae3d3eb54664109d3b0265))

## 3.5.1 - 2026-09-08

Queue teardown, and a starter an agent can use

`@dunx/infra` gives bullmq's duplicate connections a teardown owner, and one
adapter's failing teardown no longer abandons the ones queued behind it.

`@dunx/mcp` was driven from an empty directory the way an outside agent would
drive it, and answers five things it could not before.

The starter ships the `package.json` and the `@types/bun` it was missing, so
writing down what it answers now produces an app that installs, typechecks,
tests and boots with nothing added by hand. Guide search carries `suggested`,
the chapters a question's own words point at, for a query phrased as a sentence
rather than a term. `dunx_scaffold`'s feature filter matches what a feature
does and not only what it is called, so `queue` finds `jobs`. And the guide no
longer numbers two chapters 22.

### Fixes

- **mcp**: resolve the starter's version when it is served, not when it is generated ([`c39c283`](https://github.com/petarzarkov/dunx/commit/c39c283650ec9c72f38af21cc7f54d8957888985))
- **mcp**: the five gaps a clean-room agent hit ([`cf5232a`](https://github.com/petarzarkov/dunx/commit/cf5232a0a755d3bb9f12ee53fdcd3e866f9b39cf))
- **infra**: assert the late adapter directly, and bound the note's claim ([`866780e`](https://github.com/petarzarkov/dunx/commit/866780e85e6b7a19b77b08476f9d1e75745a932d))
- **infra**: let no adapter's teardown abandon the ones after it ([`fcccad6`](https://github.com/petarzarkov/dunx/commit/fcccad600c15907e7b2c852abbd6210bb628c229))
- **infra**: give bullmq's duplicate connections a teardown owner ([`a3d7dcf`](https://github.com/petarzarkov/dunx/commit/a3d7dcfdbaa4692713f956551ac7852a0fbe1088))

## 3.5.0 - 2026-09-08

MCP adoption tools, and JobEvents for awaiting a job

### Features

- **mcp**: serve the guide, the starter and the catalogue with no app ([`8fe4153`](https://github.com/petarzarkov/dunx/commit/8fe4153c24c45c865ad976af0dc1940ea9eeae57))
- **mcp**: answer resources/list and resources/read ([`82230bf`](https://github.com/petarzarkov/dunx/commit/82230bf13cde1aa7e8a072a0d2bcc8b0a76a3043))
- **infra**: expose JobEvents, so a publisher can await a job ([`6f08e8d`](https://github.com/petarzarkov/dunx/commit/6f08e8dd91900d6dada27cce38a057decf7f628f))
- **example**: five landing panels, and the demo routes they call ([`551631c`](https://github.com/petarzarkov/dunx/commit/551631cb12bc42d9fe6b313c47ac78aaef32542e))
- **example**: narrate the queue in the tour ([`41e166d`](https://github.com/petarzarkov/dunx/commit/41e166dc3b823a5d4255cf885c902c6096be1542))
- **og**: give the demo a social card, through one shared renderer ([`50a8d70`](https://github.com/petarzarkov/dunx/commit/50a8d7035f2f0c949c57cdd28a3c3bdb4d6d543a))

### Fixes

- **docs**: an item on every breadcrumb crumb ([`e54366c`](https://github.com/petarzarkov/dunx/commit/e54366cdc7331478c0accfc539a7f618070ad3ec))
- **review**: approving needs both signals, and links resolve per chapter ([`e2ed0cc`](https://github.com/petarzarkov/dunx/commit/e2ed0cc47310468552d4a6b8b92f932993305618))
- **review**: pin the action, read the last verdict, refuse a moved head ([`cc966c3`](https://github.com/petarzarkov/dunx/commit/cc966c3f966850a0d97c71f8e120bfc6517316ff))
- **review**: findings on the lines they are about, not in the body ([`2f1db80`](https://github.com/petarzarkov/dunx/commit/2f1db80e4b1634e5257af6ce3c6a97ac5a3660b5))
- **review**: a stray empty fence must not approve a flagged review ([`31a0f01`](https://github.com/petarzarkov/dunx/commit/31a0f0173c4ac741bb814199cadb4dc8f129e98c))
- **review**: render the findings list instead of posting it as JSON ([`45b6ecc`](https://github.com/petarzarkov/dunx/commit/45b6ecc050a2fbfec21ab3db6743e34ab86df16c))
- **review**: drop the checkout credential, and post prose rather than JSON ([`6bea6a5`](https://github.com/petarzarkov/dunx/commit/6bea6a57e17fc052adac8964213a9a1da0b21e2b))
- **mcp**: one boot-rule list, and resolve chapter links by path ([`0b82554`](https://github.com/petarzarkov/dunx/commit/0b825549c1655bf1ab607eaf29593dd02759a5d7))
- **mcp**: one summary extractor, and stop guessing at an ambiguous topic ([`90fe33a`](https://github.com/petarzarkov/dunx/commit/90fe33ac2833b48969349927d961408c00cb7dd8))
- **mcp**: ten review findings, and a drift guard that could not fire ([`e8b0dc1`](https://github.com/petarzarkov/dunx/commit/e8b0dc13ccf458a37ff193b6b4b587dab52b62b5))
- **mcp**: read a guide chapter through a link carrying a fragment ([`c2d9e19`](https://github.com/petarzarkov/dunx/commit/c2d9e19f7794dea44f7b08c85591cf40139922bd))
- **example**: the source allow-list resolved through the prototype chain ([`51e730e`](https://github.com/petarzarkov/dunx/commit/51e730e8734fbf5e794212871614147e5c25bf07))
- **infra**: clear the close timer, and call the event transport a stream ([`1788b75`](https://github.com/petarzarkov/dunx/commit/1788b75f07410cf5eb180ec756bb5a575a285c55))
- **example**: one class-declaration check, and derive the retry budget ([`d9a89cb`](https://github.com/petarzarkov/dunx/commit/d9a89cb84a43ebff4650835707641ca8217741a2))
- **example**: stop the retry route reaching an origin the caller chose ([`71c0491`](https://github.com/petarzarkov/dunx/commit/71c04916df985d7f46968de0050b89ad2e52f070))
- **example**: the CodeRabbit findings, including a real one in the excerpt ([`aee4215`](https://github.com/petarzarkov/dunx/commit/aee4215964dfbc44363e5024ae9e7fafb057a490))
- **example**: bound the flaky key map, and four smaller review findings ([`e97f6b2`](https://github.com/petarzarkov/dunx/commit/e97f6b2c9dc54c1fb81054db3cd6d22808b221a5))
- **infra**: key the redis predicates on the code, not the wrapper class ([`29baae5`](https://github.com/petarzarkov/dunx/commit/29baae510327e516447f62630b967305390e694f))
- **example**: count flaky-upstream failures per key, not per process ([`b2ec60f`](https://github.com/petarzarkov/dunx/commit/b2ec60f855f3ecff1c3585cda605de0a4c70f45d))

### Refactors

- **mcp**: share one argument reader between the tool sets ([`14e006b`](https://github.com/petarzarkov/dunx/commit/14e006b27ae9cf32b7ebf786789d080f3ebc679b))
- **og**: put the card shell in the shared renderer, not in both cards ([`77dd6f2`](https://github.com/petarzarkov/dunx/commit/77dd6f2b4ef7867555fa4bd8362bb55a88915787))

### Documentation

- **mcp**: correct the tool table, and record the adoption tools ([`0600c5d`](https://github.com/petarzarkov/dunx/commit/0600c5db85687e45e0495b45dd47b13aa25363e3))
- state the soak result, and what the demo page now shows ([`a30fb64`](https://github.com/petarzarkov/dunx/commit/a30fb646bec1f4caa437f5115b55c03fb9920364))

### Other changes

- **review**: post the review from the workflow, not from the model ([`3489d05`](https://github.com/petarzarkov/dunx/commit/3489d05329802702bd7b51116df960f032a8bf6c))
- **review**: dunxonu submits a pull request review, and approves a clean one ([`d36d84d`](https://github.com/petarzarkov/dunx/commit/d36d84d92f0934980a834ff2543f84f1f47c32ba))
- **mcp**: regenerate the corpus for the queues guide change on main ([`3c1c737`](https://github.com/petarzarkov/dunx/commit/3c1c7370824f6cfa0627e698a529a33e284a02ed))
- **review**: one comment per review, and a channel to post it through ([`b296802`](https://github.com/petarzarkov/dunx/commit/b296802c042dd2d0ccb6114d23846fd13df5d940))
- Update dunxonu.yml ([`1016b27`](https://github.com/petarzarkov/dunx/commit/1016b27d2590532791605c077183dcf26568de3e))
- Update dunxonu-review.yml ([`d384ae4`](https://github.com/petarzarkov/dunx/commit/d384ae4833d6969c069de502b1a63b80e5617d96))

## 3.4.1 - 2026-09-07

Dashboard home link, demo favicon, and the queues panel path

The dashboard links back to the app it is mounted in and holds a session for
the API explorer. The Queues panel moved off bull-board's own path, the demo
page has a favicon, and a defaulted constructor parameter is no longer
reported as a boot error.

### Features

- **dashboard**: a link back to the app, and a session for the explorer ([`ff58f46`](https://github.com/petarzarkov/dunx/commit/ff58f46e71fb7a39476a2c04dfe4d25ea85278a2))
- **examples**: give the demo page a favicon ([`888b988`](https://github.com/petarzarkov/dunx/commit/888b98824af1c22c7b50bf4a42229de65db6f3fc))

### Fixes

- **ci**: give checkout the release token, so the push is not the bot ([`fcc3c6e`](https://github.com/petarzarkov/dunx/commit/fcc3c6e5dc6a7f0b1f01acf15efa47727373499f))
- **ci**: push the release with an admin PAT, not GITHUB_TOKEN ([`0a258bc`](https://github.com/petarzarkov/dunx/commit/0a258bc6362853e455451cd08c09912532cf3930))
- **ci**: post a thread reply from a file, not an inline -f body ([`b5d837f`](https://github.com/petarzarkov/dunx/commit/b5d837ffbde3a67b492737a190aafd4d486be48f))
- **ci**: use the built-in code review, and list dunxonu in CODEOWNERS ([`db522a7`](https://github.com/petarzarkov/dunx/commit/db522a70a6fb017495b3b48799f4737f0f9f3c4a))
- **ci**: drop the tracking comment, so a reply is one comment not two ([`d0415e3`](https://github.com/petarzarkov/dunx/commit/d0415e3d82f5d8dd2680b76ab017b29b0b411eb1))
- **ci**: run the review skill's subagents synchronously, and name the gate step ([`92e05c0`](https://github.com/petarzarkov/dunx/commit/92e05c07717bf85380511381531a771e22cb0f67))
- **ci**: name every tool the review skill declares, and drop the futile Bun setup ([`269cd9a`](https://github.com/petarzarkov/dunx/commit/269cd9a4be81fbe2370d9cf6f829435ee332630a))
- format CODE_OF_CONDUCT.md ([`e90322e`](https://github.com/petarzarkov/dunx/commit/e90322e2d23e56a3918219f3afd86e1dd46f8191))
- **ui**: stop calling a defaulted parameter a boot error ([`600f052`](https://github.com/petarzarkov/dunx/commit/600f052c4f468e9fb91ccc1150f62e1061a3736a))
- **scripts**: close the listing race for any file, not only a dot-prefixed one ([`be274a2`](https://github.com/petarzarkov/dunx/commit/be274a2ea7373a6c894b9ba8016e51515c2d316f))
- **ui**: move the Queues panel off bull-board's path ([`ef73559`](https://github.com/petarzarkov/dunx/commit/ef735591dabd58ada2bb0cac8421b1cb5863867d))

### Documentation

- add a security policy ([`effbe7f`](https://github.com/petarzarkov/dunx/commit/effbe7f69ba8729f5c7abf09eb5dc6dd0bcb3a29))

### Other changes

- Add Contributor Covenant Code of Conduct ([`b56da2f`](https://github.com/petarzarkov/dunx/commit/b56da2fc54aebb61990b8e00b830c29a7fb2af67))
- setup dunxonu ([`2df487f`](https://github.com/petarzarkov/dunx/commit/2df487fa14a626a82b5725a229c558687d479aa2))

## 3.4.0 - 2026-09-07

Server-rendered documentation pages, trailing slash routes, a live demo

The documentation site renders every page from the app's own React tree at
build time, so a reader on a slow connection gets the finished page rather
than a flatter stand-in that was then replaced. `@dunx/http` serves a
trailing slash behind `strict: false`, `examples/full` ships a live demo
with a deploy image, and the dashboard fits a phone.

### Features

- **examples**: issue a guest session instead of taking registrations ([`575c6e8`](https://github.com/petarzarkov/dunx/commit/575c6e86fa9792635919b756eadfedd460c9ee2c))
- **examples**: a landing page and a deploy image for the live demo ([`0a67edd`](https://github.com/petarzarkov/dunx/commit/0a67edd7b753a4e2131ed08acc2a579d62f6d7ca))
- **http**: serve a trailing slash behind strict: false ([`31a101d`](https://github.com/petarzarkov/dunx/commit/31a101d0e710599ea76d0f9d98cbe4884d0b6942))
- **docs**: prerender every page, with structured data and a social card ([`6561a44`](https://github.com/petarzarkov/dunx/commit/6561a443cf9c8ce747894582197038038f926b63))

### Fixes

- **docs**: keep a partial package seed out of the chunk cache ([`a2f4dce`](https://github.com/petarzarkov/dunx/commit/a2f4dce383f1e6dfc1d187884af334869200c7df))
- **ui**: drop the Role column on a phone rather than squeezing it ([`eb33057`](https://github.com/petarzarkov/dunx/commit/eb330573526f0f81ffd72cde090cf451b92e7a80))
- **ui**: fit the dashboard tables on a phone ([`b868bc5`](https://github.com/petarzarkov/dunx/commit/b868bc56f5d6de4d12140c89ff37076d3f22de70))
- **examples**: guard the demo page's reconnect and its 401 branch ([`6bd33ca`](https://github.com/petarzarkov/dunx/commit/6bd33caaf1202f78e73cc9ff99e621789a103d0a))
- **ui**: group the dashboard navbar the way the documentation site does ([`d58bf24`](https://github.com/petarzarkov/dunx/commit/d58bf244d41d24bcd854ff38f3b36a10d3c7d617))
- **examples**: re-enable the burst button after a failed request ([`f1acf90`](https://github.com/petarzarkov/dunx/commit/f1acf90fd327698d134b4497feb29db34f8b53ef))
- **examples**: take better-auth's baseURL from config, not localhost ([`12f1dff`](https://github.com/petarzarkov/dunx/commit/12f1dff0a505a6a6027523e2b35faa34c49add4c))
- **examples**: build @dunx/testing in the demo image too ([`5648918`](https://github.com/petarzarkov/dunx/commit/5648918046298e2a6d1439929e65179b9ea09a1b))
- **examples**: skip install scripts in the demo image ([`b0c9649`](https://github.com/petarzarkov/dunx/commit/b0c964940f969917707cd4c175a78bfe0586fb9e))
- **dashboard**: report the route path the server serves, prefix included ([`958006b`](https://github.com/petarzarkov/dunx/commit/958006bc95e44e0a9f3f95bda16393c8d22a14ac))
- **infra**: key the job dedupe on JSON, not on a joined pair ([`297406a`](https://github.com/petarzarkov/dunx/commit/297406ab73643492ad10dcb4278395d61cd0c437))
- **docs**: close the server and the WebView when startPreview fails ([`23cf7f0`](https://github.com/petarzarkov/dunx/commit/23cf7f0e1bb71edf0b77eafd7f7720ffc68b1b2b))
- **scripts**: list pathnames NUL-delimited in the control-char guard ([`8d5332c`](https://github.com/petarzarkov/dunx/commit/8d5332ce4fd1b46c5634ea49bc18e1dd2e79a9f6))
- **docs**: address the CodeRabbit review on #48 ([`3a2ce70`](https://github.com/petarzarkov/dunx/commit/3a2ce70e49ccace7ca71915289a344a000c3ae9e))
- **infra**: write the job dedupe separator as an escape, not a literal NUL ([`8f96769`](https://github.com/petarzarkov/dunx/commit/8f96769f01e37fedffec75b7350db37fcc31f19f))

### Refactors

- **docs**: render the real app per page, not a second layout ([`f2102c0`](https://github.com/petarzarkov/dunx/commit/f2102c02ea3db3fd16784413c08b92d638025014))
- **examples**: mount the dashboard at /api/dashboard ([`a47b445`](https://github.com/petarzarkov/dunx/commit/a47b4451077102fd0a97dd68909d4b661f0d79f0))

### Documentation

- fix an incomplete sentence in the OpenAPI guide ([`ea95a8e`](https://github.com/petarzarkov/dunx/commit/ea95a8e71025a2d12cfb8c1b498c350cb1a81945))
- reference the live demo where a reader is already looking ([`e798eaa`](https://github.com/petarzarkov/dunx/commit/e798eaaaac7e94cee35d36f7b69dc3109dadb11c))
- **http**: state the alias-order invariant plainly ([`5ac689b`](https://github.com/petarzarkov/dunx/commit/5ac689b52e451a013f5da863b6c842dbfd469379))
- **http**: say what the checks read, not when they run ([`9fe2f2d`](https://github.com/petarzarkov/dunx/commit/9fe2f2d85716d85dda69d6c743d01fdf04df71bb))
- **http**: name the paths an alias skips, and the version per entry ([`71bf222`](https://github.com/petarzarkov/dunx/commit/71bf2221a63191e504c604411418a746e32d0273))
- lead the headline with dependency injection for Bun ([`50e6359`](https://github.com/petarzarkov/dunx/commit/50e635906306ac4517cc530a22d006f23bdab12f))
- **notes**: assess a functional-to-OOP conversion across packages, tools and infra ([`691b722`](https://github.com/petarzarkov/dunx/commit/691b72261ba34f4e59d8372292bcc7919e242dc5))

### Other changes

- **scripts**: skip a dot-prefixed scratch file rather than reading it ([`2adaa05`](https://github.com/petarzarkov/dunx/commit/2adaa05101ae0a1541cee157d68e63fe4f17931b))
- **docs**: seed a dir no package has, so the order stops mattering ([`aafc8fd`](https://github.com/petarzarkov/dunx/commit/aafc8fdd4078d6c5cfa77c67002990af8f600694))
- **examples**: decode the spawn cwd, and require both drain markers ([`545271d`](https://github.com/petarzarkov/dunx/commit/545271db7436d019228828c266ac2b15f0c16f27))
- **examples**: fail a dead spawn fast, and settle traffic on both paths ([`fd8819d`](https://github.com/petarzarkov/dunx/commit/fd8819df0e4119561ad4b170518eb6da87dabe56))
- **examples**: assert the origin check, and make three tests able to fail ([`8578b77`](https://github.com/petarzarkov/dunx/commit/8578b774c27ed1cd8094e3102f5932a161194b67))
- **examples**: give the load run an oracle, and cover the negative flows ([`24eafd1`](https://github.com/petarzarkov/dunx/commit/24eafd1698092291cb0ef1f3e596fd6b8d617841))

## 3.3.2 - 2026-09-06

Http and infra fixes, a compiled-binary example, and the create-app binary option

### Features

- **create-app**: a standalone-binary build option ([`adcefa6`](https://github.com/petarzarkov/dunx/commit/adcefa63d963ba8ff39ba86257671164c3113730))
- **examples**: a compiled-binary example ([`d4065f1`](https://github.com/petarzarkov/dunx/commit/d4065f1cbf048314fc89219e55cd1763218297c6))
- **examples**: exercise the concurrent overlap policy, and record the trap it hit ([`c824ddc`](https://github.com/petarzarkov/dunx/commit/c824ddc8b03b1c158f2c101af661585d59e5e2cb))
- **examples**: prove the Postgres relay, both halves of it ([`438196a`](https://github.com/petarzarkov/dunx/commit/438196aaf3bce6f9cb9e0d2c40770fa028b4b723))
- **examples**: compose the services from public ECR, and warn on queue sprawl ([`3a01823`](https://github.com/petarzarkov/dunx/commit/3a0182309acfd8ad349c4fa9ad9ce8e4bc4449a1))
- **examples**: soak the rest of the surface, and record the handoff ([`e1033e3`](https://github.com/petarzarkov/dunx/commit/e1033e35665a82d1bdaf16752daa5cfdfcc347bf))
- **examples**: a soak harness, and the two unbounded stores it found ([`5730e6d`](https://github.com/petarzarkov/dunx/commit/5730e6db09154cd4de2893ad785fda671e9e6d6c))

### Fixes

- **examples**: handle a boot failure in the binary, and note the Bun floor ([`2becfb8`](https://github.com/petarzarkov/dunx/commit/2becfb8d44061415c8d572a1c04c7c48695c0763))
- update funding.yml to specify GitHub and Ko-fi usernames ([`b777fd5`](https://github.com/petarzarkov/dunx/commit/b777fd5a17930982d5a77a35833fd5c397835678))
- **ci**: start the services after the build, not before it ([`dbc69c1`](https://github.com/petarzarkov/dunx/commit/dbc69c15da80d192712f6e84449227c29f8f92b1))
- **ci**: retry the image pull, which is the step that fails for no reason ([`06b460b`](https://github.com/petarzarkov/dunx/commit/06b460b9e426648fa14c825b69f08378b335761c))
- the CI flake, and three findings from the review ([`c3c60fd`](https://github.com/petarzarkov/dunx/commit/c3c60fd985ec8c693d4e10ffd5c1467ffc0b1928))
- **infra**: honour a take a validator already turned into a number ([`28136bd`](https://github.com/petarzarkov/dunx/commit/28136bdd67902696061058e9d1ea72ea491b5760))
- take the review's three findings, including one against my own fix ([`fc6a0eb`](https://github.com/petarzarkov/dunx/commit/fc6a0ebe129d2f9fe9453f5b4e4fab33a82d26cf))
- **infra**: repair two cleanup paths that only ran on success ([`2133080`](https://github.com/petarzarkov/dunx/commit/2133080fa4a9019d0a275663cc79a1fb8ddb2f13))
- **http**: keep a global throttle away from the health probes ([`be04a29`](https://github.com/petarzarkov/dunx/commit/be04a29f797aeec256a9ee4d32ab888cba89abaf))
- **http**: stop the named-client test racing its own 11 ms timeout ([`312421f`](https://github.com/petarzarkov/dunx/commit/312421f88d91d6ca6d6fa47ce54027726415cc3c))
- **site**: fall back rather than ship an empty description, per the review ([`4ed2c31`](https://github.com/petarzarkov/dunx/commit/4ed2c3140578c68618b7a5225cfdb906df0af553))
- **site**: a sibling .html per route, not a directory index ([`353f099`](https://github.com/petarzarkov/dunx/commit/353f099c768e8216e73cc8956da67b393044ad12))

### Refactors

- **examples**: destructure handler input at the parameter ([`ccfa0c2`](https://github.com/petarzarkov/dunx/commit/ccfa0c2cec3209eaa83947cd97a791f8d6974d89))

### Documentation

- add a GitHub Sponsors button to the site and README ([`3ad7799`](https://github.com/petarzarkov/dunx/commit/3ad7799f61076635a7d3fccd01da7509267ff47a))
- add examples/binary as the fifth rung of the ladder ([`ce2d100`](https://github.com/petarzarkov/dunx/commit/ce2d100beac55a4c0d73d05049af4bc160071967))
- name both handler shapes, and show the Nest side-by-side ([`6e2ad92`](https://github.com/petarzarkov/dunx/commit/6e2ad9270cddbad2f9a3f8bdc6b8fc10da005eef))

### Other changes

- give the examples job the services it never had, and a soak step ([`ca80d28`](https://github.com/petarzarkov/dunx/commit/ca80d28c688adef561075743f7ed1d255ea2ff52))
- move to Bun 1.4.2, and re-probe what its notes touch ([`54f9de6`](https://github.com/petarzarkov/dunx/commit/54f9de6f1e6309349da5628f84d7fa41d80af4cf))
- **site**: a real HTML file per route, with its own metadata and a real 404 ([`3a76f38`](https://github.com/petarzarkov/dunx/commit/3a76f385854c501bc42b063fd74441958ceb6d1e))

## 3.3.1 - 2026-09-05

The documentation moves to dunx.win

A scaffolded app now points at https://dunx.win/setup.md and llms.txt rather than
the GitHub Pages URLs, which is the only change reaching npm. The old origin
keeps serving both files, so apps scaffolded by an earlier version still resolve
them.

The site deploy becomes its own job rather than the tail of the release job. A
failed `bun run version` took the documentation down with it, and a docs change
and a publish are not the same event. It checks out `main` instead of the
triggering commit, which is what picks up the `[skip ci]` release commit, so the
Releases page carries the section that release just wrote.

The redirect workflow and its script are deleted now that they have run once and
been verified. The deployment stays live on its own; the consequence is that the
two documents it serves are frozen at this release.

### Fixes

- **create-app**: point the scaffolded agent documents at dunx.win ([`5b96907`](https://github.com/petarzarkov/dunx/commit/5b96907caf1e0f0fb33a3fbea769bf3de99a3dcb))

### Other changes

- **site**: move the documentation site to dunx.win on Cloudflare Pages ([`1898ed1`](https://github.com/petarzarkov/dunx/commit/1898ed17f3640896de656f725c85d18f3713c4f2))

## 3.3.0 - 2026-09-05

Bun 1.4.1, an HTTP/2 test client, and gatewayPort

Since 3.2.1.

**`engines.bun` is now `>=1.4.1`**, and two of the four things 1.4.1 changed are
relied on directly. `Bun.write(path, stream)` streams to disk, which is what
`LocalStorage.write` now is, and a `server.upgrade()` after an `await` no longer
leaks an HTTP/1.0 socket - dunx takes that branch whenever `@OnUpgrade` is async,
and on 1.4.0 the process then never exited. `bun install` does not enforce
`engines`, and below 1.4.1 a streamed write silently persists
`[object ReadableStream]`, so `LocalStorage` checks the floor at construction.

The `@types/bun` peer now states that floor too, on the eight packages that
declare it. It had stayed at `>=1.3.0` while `engines` and the generated app's
own types floor both moved, so a consumer on 1.3 types would have typechecked
`http2: true` against a Bun whose types have no such option and seen it pass.
`scripts/exact-versions.test.ts` pins the two floors together.

**`gatewayPort` in `@dunx/http`, and one config that no longer boots.**
`http1: false` answers 505 to every HTTP/1.x request and a websocket upgrade is
one, so a port with it set can serve HTTP/2 routes or gateways and never both.
An app declaring a gateway with `http1: false` and no `gatewayPort` used to
start and serve, and now fails at boot naming the stranded paths. Nothing that
worked is taken away: Bun answered those upgrades with a 505, so the gateways
were already unreachable and the app only looked healthy, with no per-request
log to say otherwise because the upgrade never reached dunx.

`gatewayPort` is the way to have both. The routes keep `port`, the upgrades move
to a second `Bun.serve` that takes no protocol overrides, and `app.gatewayUrl`
reports it. Both come out of one container, which is why it is an option rather
than a second `HttpFactory.create`.

`HttpOptions.http2` serves h2c on the same port as HTTP/1.1, through the same
routes and the same 404 fallback: 2.9x on a small JSON body, 2.1x on a 4 KiB
POST, 1.3x on 64 KiB. The saving is per-request framing, so it shrinks as the
body grows. `websocket.binaryType` selects what a binary frame is, including
1.4.1's new `'blob'`.

**`http2Client` in `@dunx/testing`**, because Bun's own `fetch` cannot call an
h2c origin: `protocol: 'http2'` rejects with `HTTP2Unsupported` against any
cleartext peer, whatever it serves. It mirrors `testClient` over `node:http2`.

**A data-integrity fix in `@dunx/infra/files`.** A failed S3 stream left a
truncated object in the bucket while the caller saw a rejection. Measured on
1.4.1 against MinIO, `end(error)` does not abort the multipart upload: an
`Error` and a bare string, at 7 bytes and at 6 MiB, all four committed the bytes
written so far. `S3Storage.write` deletes the key and rethrows the source's own
error. A replacement is destroyed inside the sink before any cleanup runs, so
the delete swaps a silently truncated object for an absent one rather than
saving the original; preserving it would need a temporary key and a publish
step, and `Bun.S3Client` exposes no server-side copy.

Two smaller behavioural notes. `createTestServer` does not force `gatewayPort`
the way it forces `port`, so a fixture opening a socket on the url it returns is
not refused; pass it to split the ports, and read `gatewayUrl` for the address.
And `stop(force)` forces only the socket-owning server, where it used to abort
in-flight requests on a server that holds none.

Also in this range: `bullmq` 6.3.4, the version a consumer's caret already
resolves; the full 20-subject benchmark re-run on 1.4.1, with the cross-run
deltas attributed to the machine rather than to Bun; and the measurement that
1.4.1's AsyncLocalStorage rewrite takes a sixteen-await handler from 103.60 ns
of store overhead to 5.44 ns, which moves no recorded logging figure but retires
`correlate: false` as an optimisation at any await depth.

### Features

- **testing**: an HTTP/2 client, and act on the CodeRabbit review ([`341d69a`](https://github.com/petarzarkov/dunx/commit/341d69aa06f67dd95047347c6e2fc08b6b538315))
- **http**: gatewayPort, and refuse http1: false with a stranded gateway ([`61368d1`](https://github.com/petarzarkov/dunx/commit/61368d15abf06b5cb4bdeaa0fcf8f6ec92e2b90e))

### Fixes

- **infra**: a failed S3 stream left a truncated object, and act on round two ([`e3a6dc9`](https://github.com/petarzarkov/dunx/commit/e3a6dc991ce08e92ed32c8e1488bedca642d241f))
- **http**: act on review - split-port metrics, the Blob reply, and a failed bind ([`accfe06`](https://github.com/petarzarkov/dunx/commit/accfe06aa94e7225446bf5b565c00f216e96ec9e))

### Documentation

- **bench**: measure the ALS rewrite and h2c, and record what each is worth ([`341febc`](https://github.com/petarzarkov/dunx/commit/341febc546ff92dc670444de5569dcb7aec1add3))

### Other changes

- **infra**: pin that a failed S3 replacement leaves nothing, not a truncation ([`1ac763d`](https://github.com/petarzarkov/dunx/commit/1ac763d8dcc61470eddd03ba30c37d752899c70e))
- re-run every subject on 1.4.1, and correct the Redis reconnect record ([`78ea8f1`](https://github.com/petarzarkov/dunx/commit/78ea8f158428b6505a48ba838bb076cb39de2165))
- move to Bun 1.4.1, and take the four things it changed here ([`cefd869`](https://github.com/petarzarkov/dunx/commit/cefd869ef8a9833b26065f8dc79dc0e49ff98926))

## 3.2.1 - 2026-09-04

A dropped queue socket no longer silences a worker

Since 3.2.0.

@dunx/infra/queue: a reconnect rebuilt by duplication never became ready, so a
worker that lost its blocking socket stopped consuming and stayed that way.
bullmq rebuilds through `_duplicateRaw`, which prefers `duplicate()`, and Bun
fires `onconnect` on a constructed client and not on a duplicated one. That
callback is the only thing that runs `_handleConnected()` on the replacement, so
without it the adapter never re-sent `CLIENT SETNAME`, never flipped `ready` and
never resolved `readying`, while the socket underneath answered `PING`.

Nothing on that path rejects, so the queue went quiet with no `error` emitted
and no `Worker error on &lt;queue>` logged. Measured on bullmq 6.3.4 + Bun 1.4.0 +
Redis 8.4.0: a connection at `tot-cmds=1 cmd=hello` idle for 20 hours, jobs
accumulating in `wait` with `active=0` and `failed=0`, and the stalled-check
timer still refreshing every 30s so the worker looked alive throughout. A
restart drained the backlog and wedged again on the next drop.

6.0.5 rebuilt the socket by construction, which is why `boundClientClass` began
as a constructor fix, and why this only surfaced once a consumer floated to
6.3.4 through the peer range. `duplicate()` constructs now, which covers both.

Also in this range: a reuse pass across the packages, tools and scripts, with
`HandlerMethod` and `inertInstance` moving into @dunx/core; a bench harness that
stops a server whose probe failed rather than leaving it running; and docs
corrections, including four stale claims and the duplicate-binding rule.

### Fixes

- **queue**: construct the reconnect socket, or a queue consumes nothing ([`ae1056b`](https://github.com/petarzarkov/dunx/commit/ae1056b47fe14dbf7338971fcadb8222b1cc48f1))
- **bench**: stop a server whose probe failed, and guard a null report ([`30028e4`](https://github.com/petarzarkov/dunx/commit/30028e450dcf5056763749c107d3586d40737b17))

### Refactors

- **http**: one JSON embedder for the two pages that inline a model ([`c1b0c98`](https://github.com/petarzarkov/dunx/commit/c1b0c98bb2b9ce01fd0508effcc1412c90c171d2))
- **core**: own HandlerMethod and inertInstance ([`8d82dbb`](https://github.com/petarzarkov/dunx/commit/8d82dbb5bf8e605a61d4a9a6f2506dc3b7e22ae1))
- **bench**: one measurement loop for the three side harnesses ([`1265492`](https://github.com/petarzarkov/dunx/commit/126549235bccc304b04a67e59af34c62fd3199d4))
- couple the docs model to the harness, and share the shutdown installer ([`d9ba5d9`](https://github.com/petarzarkov/dunx/commit/d9ba5d99c5ff1a6835a30caf35c4b6ad91bb1028))
- **http**: narrow the internal subpath to what imports it ([`0523f5a`](https://github.com/petarzarkov/dunx/commit/0523f5a54347e5d0c636638f14f8e1cdfd18a732))
- **scripts**: one PUBLISHED_DIRS, not four ([`42a3331`](https://github.com/petarzarkov/dunx/commit/42a33315222f6d6c18e61c119b7191e092a0406a))
- **docs**: one Stat card for the coverage and benchmark pages ([`eab266e`](https://github.com/petarzarkov/dunx/commit/eab266ef065fc40aa2011c6b44ba33325c6ad359))
- share four duplicated helpers and delete an orphaned module ([`9097f49`](https://github.com/petarzarkov/dunx/commit/9097f49fd775c21062948c102eba1e86122e95c6))

### Documentation

- **queue**: move the reconnect argument out of the JSDoc ([`ce5e578`](https://github.com/petarzarkov/dunx/commit/ce5e57882fe99aaa3d4629f4768c7483447e7226))
- say the duplicate-binding rule as a sentence ([`edc832b`](https://github.com/petarzarkov/dunx/commit/edc832b6e34d6b80d8f60dc7bdb70e14c560490c))
- the container has not been flat since 1.0.0 ([`d1775ba`](https://github.com/petarzarkov/dunx/commit/d1775ba9e13e54cc863bd0756a1fa2f51cd8693d))
- act on review, and drop a claim that did not hold ([`2d08f37`](https://github.com/petarzarkov/dunx/commit/2d08f37e9daef40e58bf4c69612a4531f0f63681))
- index metrics.md and place the two unsectioned guides ([`100d7fc`](https://github.com/petarzarkov/dunx/commit/100d7fceb8e774b1d0aa74cece837d9eeacd4d6b))
- correct four stale claims and record what was measured ([`58b4d16`](https://github.com/petarzarkov/dunx/commit/58b4d16c981e26eac6e7d242b5e5223b9ee3619c))

## 3.2.0 - 2026-09-02

Trace context replaces the request id, plus request and query stats

W3C Trace Context is now the only correlation id, adopted on every request by
default, and per-route and per-query metrics arrive behind one flag each.

**Breaking, despite the minor.** Four things that were public in 3.1.3 are gone,
so check for them before upgrading:

| Removed                     | From                | Use instead                                  |
| --------------------------- | ------------------- | -------------------------------------------- |
| `REQUEST_ID_HEADER`         | `@dunx/http`        | `TRACEPARENT_HEADER`, `TRACERESPONSE_HEADER` |
| `DEFAULT_REQUEST_ID_HEADER` | `@dunx/http/client` | nothing; `traceparent` is fixed              |
| `propagateRequestId`        | `HttpClientOptions` | `propagateTrace`, already on by default      |
| `RequestFields.requestId`   | `@dunx/core`        | `traceId`, `spanId`, `traceFlags`            |

Two behavioural changes with it. `requestLogging.trace` now defaults to `true`,
so every log line carries `traceId`, `spanId` and `traceFlags` where it used to
carry `requestId`; a log pipeline filtering on `requestId` needs repointing.
And the response header is `traceresponse` rather than `x-request-id`.

`requestLogging: { trace: false }` removes tracing outright, and
`{ traceResponse: false }` keeps it while dropping the header, which is ~500 ns
of the 4.7 us the path costs.

Minting is cheaper than what it replaced: 49.2 ns for a trace id and a span id
together through `Uint8Array.prototype.toHex`, against 260.5 ns for a
`crypto.randomUUID()` pair. An inbound sampling decision and `tracestate` are
both forwarded unchanged, so a trace an upstream sampler declined is not
re-sampled at this hop.

**Metrics.** `metrics: true` on `HttpFactory.create` counts and times every
request per route pattern, at +35.2 ns folded into the entry request logging
already builds. `DbModule.forRoot(options, { metrics: true })` times every query
at the driver, since drizzle's `logQuery` fires before the statement runs and
cannot supply a duration. `@dunx/core` gains `Durations`, `Counter`, `Gauge`,
`RuntimeStats` and `EventLoopLag` on `node:perf_hooks`, so it still has zero
dependencies. `@dunx/dashboard` gains a Stats panel, and the query shapes it
shows have their literals redacted.

There is no Prometheus endpoint and no metrics dependency: the numbers are JSON,
and the guide carries a `prom-client` recipe.

Also in this release: zod 4.5 support in `@dunx/openapi`, which now follows the
`$ref` root zod 4.5 emits for a named schema; `@arkv/logger` 0.13.0, halving a
log call for anyone on `LoggerModule`; exact dependency versions across every
manifest; and `bunx @dunx/create-app --stats`.

### Features

- **create-app**: a stats feature, and what the arkv bump actually buys ([`99e7e21`](https://github.com/petarzarkov/dunx/commit/99e7e216bd655cb3f610a08b42d6a0cf90f9f499))
- **http,core,infra**: trace context by default, and request and query stats ([`e552919`](https://github.com/petarzarkov/dunx/commit/e5529198abe07a638a8feb2980547a25249b3480))
- **bench**: a dunx-logging-arkv subject, so the production logger is measured ([`2ab2e4e`](https://github.com/petarzarkov/dunx/commit/2ab2e4e25d9e9f36fc9df438d355ece419d28deb))
- **http**: requestIdHeader, the 11% that leaves the process ([`53a8345`](https://github.com/petarzarkov/dunx/commit/53a83452834ed10e336f9941baf1a126749d3b65))
- **bench**: an in-process rig for the request-logging path, and --only ([`7126a5a`](https://github.com/petarzarkov/dunx/commit/7126a5add85af4e5c4125681c4cdffa040d84665))

### Fixes

- metrics leaked into every scaffold that picked http ([`4148bf9`](https://github.com/petarzarkov/dunx/commit/4148bf989951bfa0f6e0375dbad8c9b0c9bc7bf3))
- the second review round, two of them security or correctness ([`02e39cb`](https://github.com/petarzarkov/dunx/commit/02e39cb689a3b399619c224376550db0786df7b4))
- **http,infra,core**: address the review on trace context and stats ([`1cc6b11`](https://github.com/petarzarkov/dunx/commit/1cc6b113bbce3846be41e66926b4ff34ff2f5972))
- **bench**: rotate the variant order, and rebuild every figure from one run ([`806e84f`](https://github.com/petarzarkov/dunx/commit/806e84fc2183f52f68c9ffeab866d802fa65f8a8))
- **docs**: split overlong paragraph in openapi README (437 > 420 budget) ([`0e1002a`](https://github.com/petarzarkov/dunx/commit/0e1002a8e6e1c385921a60aa65fa7b6175cdf733))
- **docs**: address CodeRabbit review comments on PR #27 ([`0292c86`](https://github.com/petarzarkov/dunx/commit/0292c860d503c2bbac4176b453967abc747accdf))

### Documentation

- **architecture**: the arkv figure is a ratio, not a percentage of bun-serve ([`831ba68`](https://github.com/petarzarkov/dunx/commit/831ba688ad066f7d5e1d6b90ad808b65a5550656))
- **architecture**: where request logging's 4.8 us actually goes ([`533decd`](https://github.com/petarzarkov/dunx/commit/533decd4e1a645b865d7272952598d7a694c8675))
- humanize and improve readability across all documentation ([`2e008f7`](https://github.com/petarzarkov/dunx/commit/2e008f78bb454cbc72537fbfff3ba75d0490bad6))

### Other changes

- **repo**: exact versions, latest dependencies, and stagelint for husky ([`0a4bd9d`](https://github.com/petarzarkov/dunx/commit/0a4bd9d2374aea9a8912cee3d456e49827bd1554))
- **infra**: @arkv/logger 0.13.0, for a third off a log call ([`cb2a0bc`](https://github.com/petarzarkov/dunx/commit/cb2a0bc8858c2965d3629d9c1a46002b4b849b29))
- **deps**: zod 4.5, and the $ref root it now emits ([`8d812ef`](https://github.com/petarzarkov/dunx/commit/8d812ef742d8b3b0510117e5e3a73ba62850fa4f))

## 3.1.3 - 2026-08-30

A worker that cannot reach its broker no longer floods

Three fixes in @dunx/infra/queue, all on the failed-start path.

`QueueConsumer.start()` opened every worker before awaiting any of them. A
bullmq `Worker` reconnects the moment it is constructed, so against an absent
broker each retry emits `error` and the guard that force-closes on a failed
`waitUntilReady()` could not run until the first worker had finished failing.
One queue hid it; a second flooded 21,950,586 log lines in two minutes and the
process stopped making progress. Workers are opened and awaited one at a time
now, which is what the comment above the loop always claimed.

The failed-start path also force-closed workers that were already consuming.
bullmq starts consuming at readiness, so a worker that became ready while a
later one was still starting may hold a job, and `close(true)` abandons it for
stalled recovery to run its side effects again. A worker that never became ready
is still force-closed; one that did gets a graceful close, waited on for at most
five seconds.

That wait cannot escalate, and the first attempt at it was wrong. bullmq's
`Worker.close` returns the `closing` promise it already started, so a second
call with `force` is the same pending promise. The bound stops waiting instead.

The error log is throttled to one report per queue per 30s rather than gated on
recovery: bullmq emits `Worker`'s `ready` once, so a flag cleared on that event
would have silenced every outage after the first.

### Fixes

- **queue**: a close bullmq cannot escalate, and a throttle that does not latch ([`9980d87`](https://github.com/petarzarkov/dunx/commit/9980d8700f1652ef2eb5b301f7e293e5aa4cbbe2))
- **queue**: drain a ready worker on a failed start rather than forcing it ([`02dfa5d`](https://github.com/petarzarkov/dunx/commit/02dfa5d22e5390f79813fd80d7c15020da984741))
- **queue**: open each worker in turn, so a second queue cannot flood ([`7fe6d23`](https://github.com/petarzarkov/dunx/commit/7fe6d23033b95702e0699fba44d9d59099d3e684))

## 3.1.2 - 2026-08-30

A Postgres websocket relay, and the createTestServer globals warning

Stated as patch outright rather than derived, which would have read the
feat(http) in this range as a minor.

Since 3.1.1, in @dunx/http, @dunx/testing and @dunx/create-app:

`PostgresRelay` carries websocket frames over Bun.SQL's LISTEN/NOTIFY, so an app
already running Postgres needs no broker for multi-node fan-out. `WsRelay` is the
contract both relays extend and `WsRelayModule` binds, with
forPostgres/forPostgresAsync beside the Redis pair. Additive throughout:
`RedisRelay` stays bound and exported on the Redis path.

`createTestServer` stopped warning that global middleware was missing when an
HttpOptionsProvider had supplied it, which fired on every suite of an app that
took the 3.1.0 advice and told it to undo that. The onError half of the same
message is now conditional on the resolved handler rather than asserted.

A relative link on a published docs page resolved against the repo root instead
of the page's own directory, so architecture/http.md's link to bun-apis.md was a
404 on the site.

### Features

- **http**: a Postgres websocket relay, and WsRelay as the contract both bind ([`c93cfbf`](https://github.com/petarzarkov/dunx/commit/c93cfbf29bc07086462b2ba8ea043df6ae3ed4a4))

### Fixes

- **testing**: match resolveHttpOptions on an explicitly overridden onError ([`9eec298`](https://github.com/petarzarkov/dunx/commit/9eec298abb1c83b2a09d932cd24f477d6cbc7226))
- **testing**: read the resolved middleware, not the argument, before warning ([`ec7d27e`](https://github.com/petarzarkov/dunx/commit/ec7d27ece19586af1aa2e0ecdb07745ac87be354))
- **docs**: resolve a relative link against the page it was written on ([`c094db3`](https://github.com/petarzarkov/dunx/commit/c094db3af99926ccec319cbe24c16da7a25f79ed))

### Documentation

- **http**: a listening PostgresRelay holds max + 1 connections ([`b2c147d`](https://github.com/petarzarkov/dunx/commit/b2c147dbe1fcf74dcfbe98a0e1727d2988802b63))
- record the JSON binding bug as oven-sh/bun#40942 ([`cfe9ec1`](https://github.com/petarzarkov/dunx/commit/cfe9ec1c1dc94cb1b659b91b06134ecc26766598))
- **queues**: the latency turns on notification support, not the other flags ([`e5a8d7d`](https://github.com/petarzarkov/dunx/commit/e5a8d7dc89e1c25a2fbf5daefca4c77cdb4a65b7))
- **queues**: name the backend the pg-boss figures were measured on ([`337aa59`](https://github.com/petarzarkov/dunx/commit/337aa59425a6e7d5d859ddd08197345feb2fc9b4))
- **architecture**: a Postgres relay renames three calls, it does not fit as it is ([`ef837f3`](https://github.com/petarzarkov/dunx/commit/ef837f30fdf4ac79fa989aa8eca6d9234d4062b5))
- **architecture**: measure a queue, a cache and websocket fan-out with no Redis ([`39adda1`](https://github.com/petarzarkov/dunx/commit/39adda153a4a414c0a8bf30b7ab1b4492e33027f))

## 3.1.1 - 2026-08-29

A config schema, and contributions as providers

`ConfigModule.forRoot` takes either `validate` or `schema`, and the type makes it
exactly one. A Standard Schema is validated directly, so zod, Valibot and ArkType
all work with no wrapper; its issues become a `ConfigError` naming each path.
`StandardSchemaV1` moved from `@dunx/http` down to `@dunx/core`, which both
needed, and `@dunx/http` re-exports the three names unchanged.

`contribute` in `@dunx/openapi` also takes anything with a `contribute()` method,
so a contributor that needs an injected instance is a provider rather than a
closure over one. `DocumentSource` is the class to extend, and anything with the
method satisfies it structurally.

Both are additive: every existing `validate` and every fragment or thunk keeps
working.

### Features

- **core,openapi**: a Standard Schema for config, and contributions as providers ([`cd3fbf8`](https://github.com/petarzarkov/dunx/commit/cd3fbf87c8e962a0076fa71c05c339b3912493a2))

### Documentation

- retire the class-modules note, per the folder's own rule ([`3eb567c`](https://github.com/petarzarkov/dunx/commit/3eb567c5fc00b8ca3dc244c7e905249fff349322))

## 3.1.0 - 2026-08-29

Options as providers, constraint statuses, and the 1.4 fetch options

`HttpOptionsProvider` carries every HTTP setting and is resolved from the
container, so a subclass injects `ConfigService` and answers from validated
config. `AppOptions.promote` in `@dunx/core` is what binds it: core's own
mechanism for `Logger` and `RequestContext`, now callable by a framework layer.
An argument to `create()` still wins field by field, and `setGlobalPrefix`,
`enableCors`, `set` and `enableShutdownHooks` are unchanged, each with a field
alongside it applied at construction.

`WsRelayModule` binds the websocket relay as a provider and closes it at
shutdown, which `PubSub.close()` does not do for an app that never opened a
socket.

A named instance can be a subclass rather than a token, in both packages that had
a token function: `HttpModule.forRoot(init, EmailClient)` in `@dunx/http/client`
and `RedisModule.forRoot(init, SessionsRedis)` in `@dunx/infra/redis`. A subclass
is a token and a parameter type, so it resolves as a constructor parameter.
`Redis` is newly exported as the base to extend. Both string forms still work.

`toDatabaseError` in `@dunx/infra/db` turns a driver constraint error into a
`ConstraintError` carrying a status, 409 for unique and foreign key and 400 for
not-null and check, through `AppError.status`, so nothing there imports the web
layer. The driver's message stays on `cause` rather than in the response body.

`HttpClientOptionsInit` passes `compress`, `protocol` and `maxRedirects` to
fetch, and `proxy` widens to Bun's object form.

One behaviour change: an unmatched path answers 404 rather than 401 in an app
behind a global guard. `notFound: 'guarded'` restores it. `docs/guide/22-upgrading.md`
covers each item.

### Features

- **http**: WsRelayModule, so the websocket relay is a provider ([`1092aa5`](https://github.com/petarzarkov/dunx/commit/1092aa564a3850c8c74552644b7ea6c0feea5936))
- **infra**: a named Redis connection can be a subclass, and CodeRabbit's findings ([`ba4d788`](https://github.com/petarzarkov/dunx/commit/ba4d7885aa291583b8f24dec45f5f53812e74e87))
- **bench,http**: the 1.4 fetch options, profiling in the harness, and A1/A5 measured ([`093fafe`](https://github.com/petarzarkov/dunx/commit/093fafe56a741351a2c7c12375c5a32008c38c17))
- **http**: a named outbound client can be a subclass, not only a token ([`16caace`](https://github.com/petarzarkov/dunx/commit/16caacec92bcce496c610a9ae8d10cebdf462eda))
- **http,infra**: HTTP options as a provider, and constraint errors that carry a status ([`073bed3`](https://github.com/petarzarkov/dunx/commit/073bed38d4448c9b081d9579064cbd82cd393d8f))

### Fixes

- **examples,create-app**: isolate the sessions database, and write every env entry ([`8f096b3`](https://github.com/petarzarkov/dunx/commit/8f096b306cada16b4b981ba3f6b8c5127aabbaf1))
- **bench,http**: unprofiled startup samples, and a provider that can express shutdownHooks ([`ad1add5`](https://github.com/petarzarkov/dunx/commit/ad1add54ab333e8d96515d3fd884f11d3c90cf6d))

### Documentation

- **roadmap**: assign trustProxy in the W1b snippet, as the real example does ([`2e1ae4c`](https://github.com/petarzarkov/dunx/commit/2e1ae4c109a9cd9f5bc9193cd72d8d9cff771844))
- link the filed bullmq issue for the worker shutdown hang ([`7494647`](https://github.com/petarzarkov/dunx/commit/7494647b7bd06ffbba5ab8234146c941e165b60c))
- **roadmap**: record W1/W2/W6/W0 shipped, W1b withdrawn, A1-A5 settled ([`c733f30`](https://github.com/petarzarkov/dunx/commit/c733f3024a13cc128d9289771f954af6f3ac9338))
- an upgrading guide, and leak B narrowed out of Bun ([`1c564db`](https://github.com/petarzarkov/dunx/commit/1c564db451ed2fe07e337df8907f7d6bc5bf3317))

## 3.0.5 - 2026-08-29

Errors carry their own status, and the logger drains on the way out

`AppError` gained an optional `status`, and `@dunx/http`'s default mapper honours
any error that names one. An integer is not the web layer, which is what lets
`@dunx/infra` say what a failure means without importing `@dunx/http` to say it:
`CursorError` and `PageOptionsError` declare 400, so a bad cursor is a 400 in an
app that wrote no `catch`. The status is range-checked, because it is typed by hand
in a package that never sees a `Response` and a typo would otherwise throw a
`RangeError` from the error path itself. A 4xx is no longer logged as an incident.

`@arkv/logger` moved to 0.12, which brings the HTTP, syslog and sampling transports
and the `textFormat`/`logfmtFormat` renderings, all re-exported from
`@dunx/infra/logger` rather than restated. `LoggerLifecycle.onShutdown` now drains
with `closeAsync`: a transport whose sink is a network discards its queue on a
synchronous `close()`, so an app shipping to a collector lost its last batch on
every deploy.

`examples/full` reads `LOG_FORMAT` and asserts the 400 end to end.

### Features

- **core**: an error carries the status it means, whoever raised it ([`57e0fb5`](https://github.com/petarzarkov/dunx/commit/57e0fb5661d21964ea99079af22b1dd143d8749f))
- **infra**: @arkv/logger 0.12, and drain the logger on the way out ([`d557dd7`](https://github.com/petarzarkov/dunx/commit/d557dd7f7661df07f82cd3add7078c16ccc29750))

## 3.0.4 - 2026-08-29

A scaffolder you answer, not one you configure

`bunx @dunx/create-app my-api` opens an arrow-key list instead of taking flags for
what the app should do. Space toggles a feature, Enter takes the selection, and the
two lines under the list recompute as the cursor moves: which features the selection
pulls in, and which of them need Redis or Postgres running to do anything. Neither
is something a flag could show.

`--with`, `--all`, `--list` and `--template` are gone. `scaffold({ target, features })`
is the scripted path, and `FEATURES` is exported beside it. `--name`, `--force`,
`--yes` and `--help` remain, none of which chooses anything about the app. Piped or
in CI it asks nothing and writes the minimal template, so a script never blocks on a
question nothing can answer.

No prompt library arrived with it. `setRawMode` is a `node:tty` built-in Bun
implements natively, `Bun.stringWidth` and `Bun.sliceAnsi` measure and cut by
terminal columns, `Bun.color` paints and `Bun.enableANSIColors` is the capability
check. Bun 1.4 also ships `Bun.Terminal`, an undocumented PTY, so the suite answers
the real CLI with real arrow keys rather than asserting against a mock of a terminal.

A generated app also gains `bun run dev` and loses two files. `src/bootstrap.ts`
exported `createApp` while `src/main.ts` declared a local function called `bootstrap`
that imported it; there is one file now, serving under `import.meta.main`.
`src/worker.ts` and its `worker` script were dead on arrival: `QueueModule` opens the
bullmq workers itself and a `background: true` handler is forked into
`jobs/jobs.processor.ts`.

Note for anyone scripting the CLI: the four removed flags exit with "Unknown option"
rather than being ignored, so a pinned range that expected them needs the
programmatic `scaffold` call instead.

### Features

- **create-app**: pick what the app does from a list, not from flags ([`4d1df4d`](https://github.com/petarzarkov/dunx/commit/4d1df4d3bbf7ac1e978cceca1bdc9ed46c005bb5))
- **docs**: a spark that laps the hero headline ([`8ad9894`](https://github.com/petarzarkov/dunx/commit/8ad98946b8217cd63bea90101e0f8f4576b3e1e5))
- **docs**: run a request through the landing page's onion diagram ([`13d7673`](https://github.com/petarzarkov/dunx/commit/13d76732f68850e11771b91fad5feda569332248))

### Fixes

- **ci**: keep a gitignored tmp/ scaffold out of the test sweep ([`f6df3c8`](https://github.com/petarzarkov/dunx/commit/f6df3c8c428a67a7d6f6f06c909d322448abbf62))
- **docs**: guard the sheen variable, and the observer stub's own contract ([`6e304e5`](https://github.com/petarzarkov/dunx/commit/6e304e588a717f1f8e064f55f14164bb43773418))

## 3.0.3 - 2026-08-27

The scaffolder exits, and setup instructions an agent can fetch

Both from feedback on r/bun.

`bunx @dunx/create-app my-api` wrote the app, printed its next steps and then sat
there until the user pressed Ctrl+C. The feature prompt read one line with
`console[Symbol.asyncIterator]().next()`, which never ends the iteration, so the
stdin handle stayed referenced for the life of the process. A piped run always
exited, because EOF ends the iteration on its own, which is why the CLI suite
stayed green for weeks. Six ways out were probed on Bun 1.4.0 and recorded in
docs/bun-apis.md; the test now spawns the reader with a pipe it deliberately does
not close.

Starting a project with an agent had nothing to point at. There is now a setup
document served raw at https://petarzarkov.github.io/dunx/setup.md, so "set up my
project using that URL" is a usable instruction, and an llms.txt beside it linking
every dunx document as fetchable markdown. Every scaffolded app also gets an
AGENTS.md naming its layout, its commands, the services its features want running
and the rules dunx fails at boot over, plus a CLAUDE.md pointing at it. Neither
copies the framework's own instructions: both link setup.md, which moves with each
release.

A patch rather than a minor, stated outright rather than derived. No package API
changed: the scaffolder writes two more files, and the rest is documentation.

### Features

- **create-app**: setup instructions an agent can fetch, and AGENTS.md per app ([`c94c241`](https://github.com/petarzarkov/dunx/commit/c94c241dce9f25edc30cfab21aa4a27e35a7e02d))

### Fixes

- **create-app**: exit after the feature prompt instead of hanging ([`5fc5d6f`](https://github.com/petarzarkov/dunx/commit/5fc5d6fc2ffd62ddf5030e1d00e4dbfd95e0995e))

## 3.0.2 - 2026-08-26

Field notes from a NestJS migration

Four changes and a documentation pass, all from one production NestJS/Bun
application's move to 3.0.1, plus the two Dependabot alerts on the benchmark
harness.

`config.get('db.host')` reads a dotted path, up to three segments, checked
against the config type the way a top-level key already was. `asSqlite(connection)`
narrows `DbConnection.raw` with a check rather than the cast a SQLite app needed
for pragma and trigger work. `consume: 'if-any'` lets queue wiring land several
commits before the first `@JobHandler`, which is what an incremental migration
does. And `ClientAddress.of()` returns `10.0.0.1` where it used to return
`::ffff:10.0.0.1`, the same address in the notation every caller was converting
it to.

**A patch rather than a minor, stated outright rather than derived.** Three of
the four are additive API, which semver would call a minor; the version is set
by hand for that reason and this note is where that is on the record.

**One thing to read before upgrading.** An app that stored the IPv4-mapped form
and compares those rows against `ClientAddress.of()` stops matching until the
stored values are normalised too. Nothing else changes an existing call: a
config key that itself contains a dot is still read whole, and every `get` written
before paths returns exactly what it did.

The migration also corrected the documentation it had been misled by. The
`.js`-extension warning is now conditional on `moduleResolution`, since it is a
large diff under `nodenext` and no diff at all under `bundler`. A type alias in a
constructor is its own boot-failure item. The `@nestjs/throttler` row said
`undesigned` while five exports ship.

### Features

- **core**: dotted paths in ConfigService.get ([`900da71`](https://github.com/petarzarkov/dunx/commit/900da713ad60eb0eeb8a3800f6287df4f4f46bfb))
- **infra**: asSqlite, and consume: 'if-any' for incremental migrations ([`41d7df8`](https://github.com/petarzarkov/dunx/commit/41d7df86f463ead90e9e636fde28d29d2b0e71fe))
- **bench**: ASP.NET Core minimal API and MVC subjects ([`5813773`](https://github.com/petarzarkov/dunx/commit/5813773c6d9716b39aa13b01e5f7de02c7bc649f))
- **docs**: motion for the documentation chrome ([`4408528`](https://github.com/petarzarkov/dunx/commit/4408528752cf2a9c3fd8cfe0ecb566bcde8da6e6))

### Fixes

- **http**: return IPv4-mapped client addresses in their IPv4 form ([`3b15806`](https://github.com/petarzarkov/dunx/commit/3b15806564042918d9881c02e9a28a708bcdf118))
- **http,openapi**: let the client and OpenApi forRootAsync take imports ([`148c24d`](https://github.com/petarzarkov/dunx/commit/148c24d06d0f02dc0a0fd122af291e7fcbe7fd6b))
- **infra**: let ScheduleModule and RedisModule forRootAsync take imports ([`d1553e5`](https://github.com/petarzarkov/dunx/commit/d1553e5fa8c5d3f7ecb9552609a1866207f737ae))
- **infra**: name a thrown non-Error in a schedule's lastError ([`f68da45`](https://github.com/petarzarkov/dunx/commit/f68da45aaf0dc87c248fe4dee27210e3916f6d9b))
- **openapi**: keep the sorter shorthands offered, and pass raw source through as source ([`a9ea444`](https://github.com/petarzarkov/dunx/commit/a9ea44436fd1967c0e8e41332ec8cee3c8f98f6c))
- **scripts**: keep calling a heading-delimited target a section ([`f9e7e87`](https://github.com/petarzarkov/dunx/commit/f9e7e87969c9491434d5d1e1972644c63dc5ec44))

### Performance

- **docs**: unmount after every test, cutting the suite from 16.6s to 3.7s ([`c3586b3`](https://github.com/petarzarkov/dunx/commit/c3586b3cdb55c79bf3ebff78820f43637b030fd6))

### Refactors

- stop exporting 23 symbols nothing outside their file uses ([`fdeae59`](https://github.com/petarzarkov/dunx/commit/fdeae59a06c2d3a5adac0a0aaf4f78c621aa06e4))
- **http**: use AsyncModuleConfig instead of restating it inline ([`364eaba`](https://github.com/petarzarkov/dunx/commit/364eaba90bee49eefb7a69fa338eb470f61aa546))
- one source for the positioning, read by both the README and the hero ([`bd2ecda`](https://github.com/petarzarkov/dunx/commit/bd2ecdaf3a67381e6a5565bb28f29f3c80313a6d))

### Documentation

- corrections from a NestJS migration's field notes ([`088fcc3`](https://github.com/petarzarkov/dunx/commit/088fcc3caaf68e7bed070e32dc8ccd708ad385c7))
- trim CLAUDE.md back to rules, with the rationale linked once ([`0433b22`](https://github.com/petarzarkov/dunx/commit/0433b2266fa6b12ecc92639b3b30b43156b8cf26))
- **architecture**: tools/* is published, internal/* is the private half ([`17a9d99`](https://github.com/petarzarkov/dunx/commit/17a9d993cce7e5e79ab5822924001eb2251dda05))
- correct what coverage counts that no test can reach ([`695d3ca`](https://github.com/petarzarkov/dunx/commit/695d3ca08fc427d0586f2e0ac3f12f38d3210da0))
- link the Firecracker deployment ([`6cccbe8`](https://github.com/petarzarkov/dunx/commit/6cccbe87f5cdc7bc27a3dd0cae4b3291f4f1dd26))
- showcase Firecracker, and cut two lines that describe the document ([`cf981bc`](https://github.com/petarzarkov/dunx/commit/cf981bc6d6e8b1f3612e1f06a64d4ebd6e669e8c))

### Other changes

- **bench**: bump the two Go deps Dependabot flagged ([`95c5acb`](https://github.com/petarzarkov/dunx/commit/95c5acb58cfc007bc224fdbaa7dad1deb6caeaec))
- stop uploading the screenshots ([`1367ae2`](https://github.com/petarzarkov/dunx/commit/1367ae247ddecff2202897ce8f40155e3b364bdf))
- **docs**: check that every @dunx import in a guide really exists ([`16b11bd`](https://github.com/petarzarkov/dunx/commit/16b11bd8d89d1f465abfd4a492b7b336afea909c))
- **lint**: raise max-lines to 800 for test files ([`53e1cbe`](https://github.com/petarzarkov/dunx/commit/53e1cbe718cd13a3c74dd0f9a9f935d5ecb65f0e))
- drop six dependencies nothing imports ([`24413ad`](https://github.com/petarzarkov/dunx/commit/24413ad230097acf418f66ede58b463a26235c86))
- **infra**: cover JobProcessor, the child half of a sandboxed worker ([`2e28c50`](https://github.com/petarzarkov/dunx/commit/2e28c5097d6b687605e4ade73f058a1b26428d79))
- **infra**: run the S3 suite against MinIO, and declare services in one job ([`3267959`](https://github.com/petarzarkov/dunx/commit/3267959bb7ea1bddfa46ec2aa3ff49d1e58592a1))
- take the coverage model from the coverage job instead of rebuilding it ([`2d46edd`](https://github.com/petarzarkov/dunx/commit/2d46edd0ba81d04a69c86d209f912780fbbde085))
- raise the infra and openapi floors, and show the coverage number on success ([`0d0de97`](https://github.com/petarzarkov/dunx/commit/0d0de975a17492804043e6fdcf5cfe9982a01af4))
- give the test jobs a valkey service, and upload the dot-prefixed screenshots ([`10a1863`](https://github.com/petarzarkov/dunx/commit/10a186302cb9c38488834f4fe01bc585b1d1e66f))
- run every gate through one command, and fail on the first new lint warning ([`9440ab9`](https://github.com/petarzarkov/dunx/commit/9440ab907966bf302fb0ca13314dda89bd62afeb))
- gate every published workspace at 90% coverage ([`1743282`](https://github.com/petarzarkov/dunx/commit/17432822c37955e4330c225d676aa7fb34b1a9ba))
- **docs**: drive the built site with Bun.WebView instead of playwright ([`3c2a149`](https://github.com/petarzarkov/dunx/commit/3c2a14985d1e3090e0ed1adbbdf9aef91218da41))

## 3.0.1 - 2026-08-23

Drop the deprecated re-exports and fix what the screenshots showed

`@dunx/http` no longer re-exports the 56 plumbing symbols that moved to
`@dunx/http/internal` in 3.0.0. Those re-exports carried a `@deprecated` tag
promising removal in 4.0; the package has no consumers to give a window to, so
that notice is superseded rather than honoured, and the removal lands here.

A patch rather than a major because the version is a statement about what
happened to users, and nothing happened to any. The commit that removes them is
marked breaking, so the API record stays accurate either way. The supported
surface is 133 exports on the barrel and 13 on `./client`, unchanged from 3.0.0;
`surface.test.ts` freezes both.

The documentation site gained a screenshot script and six fixes it found.

The hero sold the pitch the README stopped selling in 3.0.0: "Enterprise
structure. Bun-native speed." over a throughput panel, before a reader knew what
dunx was. It now leads with what the packages bundle, and speed moved down to
sit with the benchmark summary.

Prose ran at four different line lengths - 95, 107, 133 and 139 characters -
because the reading measure the theme had a variable for was never set. It reads
at 74 everywhere, and code blocks and tables still take the full column.

A short page left the footer floating with 525px of dead space under it. On a
phone the install command read `bun add @dunx/core @dunx/http @du`, scrollable
with the scrollbar hidden, which looks the same as broken. Two sidebar entries
sat unlabelled above the first section heading. The link to a guide's source was
dimmed to caption grey with nothing to say it was clickable. Inline code carried
a border that turned a sentence naming seven symbols into a ransom note.

### Breaking changes

- **http**: remove the deprecated re-exports ([`05139dc`](https://github.com/petarzarkov/dunx/commit/05139dcfd1a47cabc82d70245af736b708b604fb))

### Fixes

- **docs**: screenshot the site, then fix what it showed ([`6bc2502`](https://github.com/petarzarkov/dunx/commit/6bc25029a8111c0121d8b393ca5271a47295d483))

## 3.0.0 - 2026-08-23

a smaller public surface, five transform fixes, and documentation that stops repeating itself

This release acts on an external review of the repository. Nothing in it is
source breaking: every symbol that moved is still exported from where it was,
and the container fixes turn failures into successes rather than the reverse.
The major is deliberate, because the shape of the public API changed and a
deprecation clock now runs against it.

**Five defects in `@dunx/transform`, each reproduced with a failing test before
it was fixed.** Four of them broke the promise that a type which erases is a
boot error naming the parameter rather than a silent `undefined`:

- `import type Foo from './foo.js'` and `import type * as NS from './ns.js'`
  were never collected, because only named specifiers were read. Their names
  were emitted bare into the dependency thunk, so resolution threw a raw
  `ReferenceError` instead of the boot error.
- A qualified name was sliced whole and looked up against a map keyed on bare
  names, so `ns.Thing` never matched. Only the leftmost identifier has to exist
  at runtime, and that is what is checked now: a value namespace import still
  emits `ns.Thing`, and a type-only one is unresolved naming `ns`.
- A local `interface Logger` poisoned a `class Logger` it merged with in the
  same file. Top level class declarations are subtracted from the erasure map,
  classes only, since `const X` beside `interface X` really is erased.
- A constructor parameter with a default failed boot, so
  `constructor(retries = 3)` could not be built at all. It is recorded as
  optional now and the container passes `undefined`, letting the default stand.
  A rest parameter is still an error, and a test says that is deliberate.

The fifth was a false claim rather than a crash. `edits.ts` said splicing
preserved the line numbers stack traces point at, and it did not: three lines
were inserted per annotated class, so a throw in the third class of a file
reported six lines low. The dependency record is emitted on the class's own
closing brace line, so the line count is unchanged, and a test asserts it.

**`@dunx/http` had grown to 173 barrel exports**, every one a semver promise, and
about a third were the framework's own plumbing: route table construction, the
middleware fold, the relay codec, the discovery readers, and the retry and JSON
helpers behind the client. Those 56 symbols move to a new `@dunx/http/internal`
subpath, which carries no stability promise.

The barrel and `./client` still re-export all of them under a `@deprecated` block
naming the replacement, so no import breaks on this release. They are removed in
4.0. The supported surface is 133 on the barrel and 13 on `./client`, and
`surface.test.ts` freezes both lists so an addition shows up in a diff.

**Comments are now gated the way prose already was.** `packages/` and `tools/`
measured 31.5% comment lines, and the densest were design memos in JSDoc costume.
Length rather than density turned out to be what separates those from a comment
that earns its place: the median block was four lines, while 131 blocks over
twelve lines held 2,437 lines between them, 30% of every comment in 8% of the
blocks. All 131 are gone. A flat density budget was rejected because the
documentation site builds its API reference out of the same doc comments, so it
would have charged a package for documenting itself.

**Documentation stops saying the same thing twice.** The package READMEs went
from 3,204 lines to 790, none over 100: what it is, install, one worked example,
and a table linking the guide chapter that owns each area. The guide is canonical
and each table says so. `docs/research/` and `docs/roadmap/`, 14 files of
measurement records and planning notes, moved to `internal/notes/` and out of the
tree a new reader browses; `docs/ROADMAP.md` stayed, since it is the public
summary the README links.

**The README leads with what dunx bundles.** It sold Nest style dependency
injection at Bun speed, which is not why anyone would switch. What is unusual is
that controllers, validation, OpenAPI, WebSockets with a Redis relay, bullmq,
drizzle over both `bun:sqlite` and `Bun.SQL`, S3, images, scheduling, health
checks, throttling, compression, an HTTP client, better-auth, a test harness, an
ops dashboard, a scaffolder and an MCP server ship together under one version
number. Dependency injection moved to fourth, and the benchmark table from
headline to reassurance.

Smaller corrections: the README badge claimed Bun 1.3 while every `engines` field
required 1.4, and CLAUDE.md numbered its rules 1, 3, 2, 4.

### Fixes

- **transform**: five defects in constructor dependency recording ([`55d2b4b`](https://github.com/petarzarkov/dunx/commit/55d2b4b365a2072db158208ba3eb82c0daa2ecb5))

### Refactors

- **http**: move the framework's own plumbing behind ./internal ([`f677dc8`](https://github.com/petarzarkov/dunx/commit/f677dc8b59438c3cd4b456d796fcfaceb25c904a))
- cut the design memos out of source comments ([`e261461`](https://github.com/petarzarkov/dunx/commit/e261461df01e5668ca3bde69b99db6ab3157f8fe))

### Documentation

- lead the README with what dunx bundles, not with DI ([`6e8287a`](https://github.com/petarzarkov/dunx/commit/6e8287a09aec6ff83260c30b2ee795efcb99a5bc))
- cut the package READMEs to a page each ([`34f5824`](https://github.com/petarzarkov/dunx/commit/34f5824191ad871ffd2fe86f151edf5c15c9d3e5))
- correct the Bun badge and the rule ordering ([`33b3d92`](https://github.com/petarzarkov/dunx/commit/33b3d92ffce128049ffe234e444e2d51e112ec64))
- move the working notes out of the user-facing tree ([`101cd0b`](https://github.com/petarzarkov/dunx/commit/101cd0b088fb24010929ac27be9b86b9e62b3468))

### Other changes

- **scripts**: gate source comments on block length, not density ([`67c28b8`](https://github.com/petarzarkov/dunx/commit/67c28b82248a915cdc037de4cf4e099c7b40ced8))

## 2.5.0 - 2026-08-22

response compression, W3C trace context, and compile-time response shapes

Three additions to `@dunx/http`, none of them on by default, and one of
them a type-level check that costs nothing at runtime.

**Response compression.** `Bun.serve` does no content encoding at all, so
`@dunx/http` had no answer for it. `Compression` is a middleware the app
registers itself with `app.use(Compression)`, so an app that does not want
it has no branch in the request path to skip. It picks the sync encoder for
a body it can buffer and `CompressionStream` for one it cannot, which is
what lets a small response carry an accurate `content-length` while an SSE
feed still streams. `zstd` and `gzip` are offered and negotiated by
q-value; `vary`, weak `ETag`s, `no-transform`, 204/205/304 and 206 are all
handled the way the RFCs ask.

Two codings were measured and refused. Brotli encodes a 6.4 KB body in
6,344 us against gzip's 23, and the `level` that would fix that is accepted
and ignored. `deflate` is worse: `Bun.deflateSync` emits raw DEFLATE where
`CompressionStream('deflate')` emits zlib, which is what the header means,
so offering it would have flipped wire format at the buffering threshold.
Both are recorded in docs/bun-apis.md.

**W3C Trace Context.** `requestId` already spans two dunx services but
cannot span one that is not dunx. `requestLogging: { trace: true }` adopts
an inbound `traceparent`, puts `traceId`, `spanId` and `parentSpanId` on
every line the request writes, and `@dunx/http/client` forwards the trace
to whatever the app calls. One header parsed and one written: no exporter,
no sampler, no collector, no dependency. Off by default, at 360 ns per
request when on.

Not an OpenTelemetry integration, and that was measured too. Bun 1.4's OTel
support patches `node:http` through `require` only, and produces no spans
for `Bun.serve` or `fetch`, so an SDK here would be 73 packages watching
none of the traffic.

**Response shapes, checked at compile time.** The verb decorators now hold
a handler's return type against its own `response` entry for the success
status, so a handler answering with a shape the document does not describe
is a compile error in the controller rather than a surprise for whoever
read the document. It found one already: `User` documented a `tags` array
the table has no column for. Nothing is validated at runtime, so the
request path is unchanged.

**Two changes are breaking, despite the minor bump.** `@dunx/infra`'s root
barrel no longer re-exports `/db`, because `export *` put a static
`drizzle-orm` import in the root chunk graph and made an optional peer a
hard requirement of `import '@dunx/infra'` for every consumer. Import those
symbols from `@dunx/infra/db`, which was already the used path. And
`engines.bun` is now `>=1.4.0` across every package: compression needs
`Bun.zstdCompressSync` and `Bun.cron` only honours `{ tz }` from 1.4.

Packages also stopped shipping source maps. `sourcemap: 'linked'` embedded
full `sourcesContent`, so each one published its own TypeScript inside the
`.map` and the maps were 50-64% of the tarball by byte.

Also in this release: `bun run --parallel` for the multi-workspace scripts,
so `test` and `typecheck` prefix every line with its package; and a
recorded spike showing `Bun.WebView` drives the dashboard headlessly on
Linux with no display and no dependency, which is the browser assertion
happy-dom structurally cannot make.

### Breaking changes

- **infra**: keep /db out of the root barrel, so drizzle-orm stays optional ([`ee0b929`](https://github.com/petarzarkov/dunx/commit/ee0b92932d8b72dcd067712c76ced22ff7ac4fbd))

### Features

- **validation**: enforce response shape checks at compile time across routes ([`4cbac38`](https://github.com/petarzarkov/dunx/commit/4cbac382e67ec295aff43ea78cb4e750392ce55a))
- **http**: W3C Trace Context, adopted inbound and forwarded outbound ([`e8e3146`](https://github.com/petarzarkov/dunx/commit/e8e3146275ec37e2cc2c442f352529f1ac20e65e))
- **http**: opt-in response compression on Bun's own compressors ([`11ae3f2`](https://github.com/petarzarkov/dunx/commit/11ae3f2b79137a7402d13f2b34937c45162e53ea))

### Fixes

- **http**: withdraw the deflate coding before it ships ([`12ceaf9`](https://github.com/petarzarkov/dunx/commit/12ceaf9c521f5eb7415e6b07e6ef7dab7ca02dfa))

### Documentation

- **openapi**: swagger-ui-dist is a dependency, not an optional peer ([`f5ac14e`](https://github.com/petarzarkov/dunx/commit/f5ac14ef751e435da9249c5cc86fc5ccc4e9e25e))
- **architecture**: Bun.WebView drives the dashboard headlessly, measured ([`8c84686`](https://github.com/petarzarkov/dunx/commit/8c8468691e7512e13d737d7366e9b7d1c114f9cc))

### Other changes

- require Bun >= 1.4.0 ([`2d8c6b4`](https://github.com/petarzarkov/dunx/commit/2d8c6b41bf1466a1cf83f7a08700a6828d88ca28))
- stop shipping source maps ([`0f81d4b`](https://github.com/petarzarkov/dunx/commit/0f81d4b7dbc5824937cbbf15f7b15d6062801e36))
- **create-app**: re-sync the vendored users template ([`a60667f`](https://github.com/petarzarkov/dunx/commit/a60667f2760077d510476187a8183a0ffd42daa2))
- run multi-workspace scripts with bun run --parallel ([`4d877e8`](https://github.com/petarzarkov/dunx/commit/4d877e8f24860647de8fb52393781e5dd5c057be))

## 2.4.0 - 2026-08-22

bun --watch works, health probes documented, schemas named

### bun --watch and bun --hot restart on any source change

`@dunx/transform`'s plugin read source with `Bun.file`, which loads it behind Bun's
back, so every file the plugin handled dropped out of Bun's watch list. Since the
plugin handles every `.ts`, `bun run dev` restarted only on a change to the
entrypoint, in every dunx app. The plugin now reads through Bun's own loader:

    await import(`${path}?`, { with: { type: 'text' } })

The `?` is required, or the specifier still ends in `.ts` and re-enters the plugin.

The transform was never the cause: a plugin returning the source byte for byte broke
the watcher identically. Three other repairs are unavailable, and all three were
measured before this one was found. A runtime `onLoad` may not decline (returning
`undefined` is a `TypeError`), `watchFiles` on the result is accepted and ignored,
and `filter` is a path regex that cannot skip a file whose contents decide.

Free: `examples/full` boots in 353 to 365 ms reading through `import` against 354 to
374 ms with `Bun.file`, at 135 MB RSS either way. `watch.test.ts` guards it by
spawning a real watch and editing a real import, and fails if the read regresses.
Found via oven-sh/bun#4689.

### Every hoisted schema carries a title

A `components/schemas` entry now gets a `title` equal to its own key, unless it
declares one. Swagger UI labels a model `title || displayName || name`, and a `$ref`
reached through `items` supplies neither fallback, so `array&lt;User>` rendered as
`array&lt;object>` while the same `User` at the root of a response read as `User`.
Contributed schemas are titled too, so better-auth's `Session` reads like a
generated `User`.

This does not undo the refactor below it. That one moved _prose_ out of `title`,
because a sentence there is what a reader sees instead of the type name. The title
added here is the name, identical to the component key, so the Schemas list reads as
type names either way and `description` still holds the prose.

### response takes a plain JSON Schema

`RouteSchemas.response` accepts a JSON Schema object as well as a Standard Schema,
because a JSON Schema needs no conversion. `$id` hoists it into `components/schemas`
and leaves a `$ref`; without one it is inlined. Documenting a response no longer
costs a validator dependency.

Responses only. `body`, `query` and `params` are parsed, so they still need a
validator.

`JsonSchema` moved to `@dunx/http`, which is the lowest common owner now that
`RouteSchemas` names it. `@dunx/openapi` re-exports it, so no import changes.

### Health probes are in the document

`/health/live` and `/health/ready` appear under a `Health` tag, with the report as
`components/schemas/HealthReport` on both the 200 and the 503.
`HealthModule.forRoot({ documented: false })` mounts `HiddenHealthController`
instead: the same two routes, served and undocumented.

`HEALTH_REPORT_SCHEMA` is exported, so an app answering on its own paths can
reference the same definition. It restates the `HealthReport` interfaces, and
`health.test.ts` compares it against a report the registry produced so the two
cannot drift.

### Swagger UI options

`OpenApiModule`'s `ui` takes every Swagger UI parameter, typed, with `RawJs` for the
seven that are functions and therefore cannot cross from a server-rendered page as
values.

`swagger-ui-dist` is a `dependency` of `@dunx/openapi` rather than an optional peer,
so it installs without being named. It costs 12 MB in every install of the package,
including one that only serves `openapi.json`.

### Request bodies in the request log

`requestLogging: { requestBody: true }` includes the body. On a route that declares a
body schema the reader is buffering it anyway, so this costs 1.87 us; on a route with
no schema it reads the raw text rather than cloning the request, at 28.81 us.

### Examples, and Rule 4

`examples/full` uses `HealthModule` rather than a hand-rolled controller, with its
indicators declared once and read by both the probes and the dashboard's `probes`
panel.

Four features had shipped with no example, and now have one: `ThrottleModule`
(2.2.0), `ScheduleModule` and `StaticModule` (2.1.0), and `@dunx/http/client`.
All four are scaffoldable, taking `bunx @dunx/create-app` from 13 features to 17.

CLAUDE.md gained Rule 4: a feature is not shipped until an example uses it. Writing
these examples found a Bun parse bug that every scheduled service would have hit,
recorded in `docs/bun-apis.md`: a class with a decorated member cannot contain a
read-modify-write on a private field, so `#count += 1` next to a `@Cron` is a
`SyntaxError` naming neither.

Worker logs also keep their colour across the sandbox fork, which bullmq gives a
piped stdout.

### Upgrading

Two things change generated output, so re-record any golden-file test of your
OpenAPI document:

- every `components/schemas` entry gains a `title`
- `/health/live` and `/health/ready` are documented unless you pass
  `documented: false`

### Refactors

- update schema metadata to use 'description' instead of 'title' ([`d44bd14`](https://github.com/petarzarkov/dunx/commit/d44bd146a7df43a215f668ed1edc8ada1bcfc742))

## 2.3.1 - 2026-08-22

enhance Swagger UI integration by adding favicon and improving asset handling

## 2.3.0 - 2026-08-22

remove inlined OpenAPI explorer and integrate swagger-ui-dist

- Deleted the inlined OpenAPI explorer from `packages/openapi/src/ui.ts`.
- Updated `tools/create-app/src/features.ts` to include `swagger-ui-dist` as a dependency for the OpenAPI feature.
- Modified `tools/create-app/src/generate.ts` to add `swagger-ui-dist` to the third-party dependencies.
- Adjusted `tools/create-app/templates/features/docs/docs.demo.ts` to log requests for assets served from `swagger-ui-dist`.
- Created a new `docs/roadmap/bun-1.4-adoption.md` to document the impact of upgrading to Bun 1.4.
- Added a new FastAPI example in `internal/bench/servers/python/fastapi_app.py` for benchmarking.
- Introduced `packages/openapi/src/swagger.ts` to handle the resolution and serving of Swagger UI assets.
- new benchmarks measured on bun 1.4

## 2.2.1 - 2026-08-21

### Features

- **http**: warn when socket middleware silences error reporting ([`835c74d`](https://github.com/petarzarkov/dunx/commit/835c74d308c40504ef768b6c7cf92524eed22e31))

### Fixes

- **http**: put the request id on a mapped failure ([`e8c40e1`](https://github.com/petarzarkov/dunx/commit/e8c40e1da098834019b19ea0a6c9cb770d5dd2a9))
- **health**: take uptime from a monotonic clock ([`a2c285b`](https://github.com/petarzarkov/dunx/commit/a2c285b058d675e06d600b607df0194290a8a359))
- **release**: stop the pipeline deadlocking on its own generated commit ([`a984d34`](https://github.com/petarzarkov/dunx/commit/a984d34e7e8c2d526699c2890accde7031f8b26a))

### Documentation

- split the preflight paragraph under the prose budget ([`3d01f05`](https://github.com/petarzarkov/dunx/commit/3d01f050415c6bda5a315ba7eb7d00101c78977b))
- correct two claims the code does not make ([`0f2ab40`](https://github.com/petarzarkov/dunx/commit/0f2ab4028f64d7457a1f53909c0e37c18e6ec051))

## 2.2.0 - 2026-08-20

a throttle, websocket middleware, sync paginate, and a teardown that finishes

Re-triggers the 2.2.0 release, and fixes the reason it did not happen the first time.

Merging the release pull request produced a green CI run that published nothing.
getReleaseTrigger reads HEAD's subject, and GitHub had made HEAD a merge commit
whose subject is 'Merge pull request #3 from ...' - the release(minor) line it was
looking for was on the first line of the _body_, where the parser deliberately does
not look. A release pull request could therefore never release, and the only symptom
was a successful run and an unchanged npm.

mergeSubject reads that one line, and only when the commit really has two parents.
The subject-only rule is otherwise untouched, which is the point: a body is where a
revert or a changelog paste puts the word, so scanning it generally would publish by
accident. It takes the parent count as an argument rather than shelling out, so it is
a pure function the tests drive without a repository to merge in.

The five items 2.2.0 carries are described on d6b6b19 and in the changelog it
generates.

Co-Authored-By: Claude Opus 5 (1M context) &lt;noreply@anthropic.com>

### Fixes

- **release**: put the release commit's body in the changelog ([`dd9b0b1`](https://github.com/petarzarkov/dunx/commit/dd9b0b1dd2989e458f59842ef51bc63895b2185c))

### Documentation

- rewrite the guides against the 2.1.1 source ([`55c3674`](https://github.com/petarzarkov/dunx/commit/55c3674e6ce250e38bff17d86e30b9511ff7dcae))
- **changelog**: update changelog for 2.1.1 release, rename OnDrain to OnBeforeShutdown ([`63ac16c`](https://github.com/petarzarkov/dunx/commit/63ac16ce1e94e1176c06876a86a8cfca602e8f40))

## 2.1.1 - 2026-08-19

rename the drain hook, and document what 2.1.0 shipped

**`OnDrain` is `OnBeforeShutdown`.** The name was already taken. `@dunx/http` has
exported `@OnDrain()` as a **websocket handler** decorator since long before this
lifecycle phase existed, where it means "backpressure relieved, safe to resume
sending". Shipping a second, unrelated `OnDrain` in `@dunx/core` left one framework
with two of them, and `import { OnDrain } from '@dunx/http'` gets the decorator, so
`implements OnDrain` from that import is a confusing error rather than a hint.

The newer name moves, being hours old against a decorator that is not. Everything
else keeps the word, since none of it collides: `App.drain()`, `drainDelayMs`,
`Readiness.draining`. The interface, its method and its guard are what changed.

It also lines up with what it replaces. Nest's `beforeApplicationShutdown` runs
before `onApplicationShutdown`, which is this split exactly, and the migration table
in the lifecycle guide now says so rather than mapping it onto `OnShutdown`.

Technically breaking, released as a patch. 2.1.0 is hours old, the phase it renames
was new in it, and a major for a name correction is worse churn than the correction.

**A GitHub release is created again.** 2.1.0 produced a `v2.1.0` tag and no release:
Actions does not put `GITHUB_TOKEN` in the environment on its own and the release
step's `env:` named only `FORCE_PUBLISH`. The tag hid it, because the tag push falls
back to the credential `actions/checkout` persists, so half the feature worked. The
skip is now loud under `GITHUB_ACTIONS` and quiet locally, since reporting both the
same mild way is what let it through.

**The guide covers what 2.1.0 added.** Scheduling and health checks were documented
in their package READMEs and nowhere in the tour, so a reader following it never
learned they exist. Two new pages, and the lifecycle guide gains the shutdown phase
it was missing.

That needed renumbering rather than appending: sections are ordered by the numeric
prefix, and appending split Infrastructure around Going live, which
`site.test.tsx` catches as non-contiguous. Scheduling is 16 and health checks is 20,
so authentication, files-and-images, deployment and agent-tooling shift up one.
Slugs strip the prefix, so no URL changes.

## 2.1.0 - 2026-08-19

health checks, a Bun.cron scheduler, and graceful draining

### Features

- **http**: health checks, and the drain that makes readiness mean something ([`977d550`](https://github.com/petarzarkov/dunx/commit/977d550ec63a1ec7979cee2dc297714ef91df3fe))
- **infra**: SchedulerModule on Bun.cron behind @dunx/infra/schedule ([`3b07ac3`](https://github.com/petarzarkov/dunx/commit/3b07ac3cbf4410ab9a4f01fc30fe5327dd0123c3))
- **formatting**: enhance pre-push hook to enforce code formatting and prevent unformatted files from reaching CI ([`3e0d25f`](https://github.com/petarzarkov/dunx/commit/3e0d25f8f470ef658afffc458ded578a2360cd65))
- **core**: name the runtime in the boot entry ([`fbb069e`](https://github.com/petarzarkov/dunx/commit/fbb069e0206ea348d6d854fe2a9e7cf88cae37db))
- **release**: tag each release and create the GitHub release ([`e82c2e1`](https://github.com/petarzarkov/dunx/commit/e82c2e106f7c1f24ef37d1f9e8c24ef1856e85bf))
- **docs**: a page per release at #/releases/&lt;version> ([`b9461f5`](https://github.com/petarzarkov/dunx/commit/b9461f521c726358d977eec42a869638d23e7c01))
- **core**: add the OnDrain lifecycle phase ([`8ea2bf1`](https://github.com/petarzarkov/dunx/commit/8ea2bf108f2d390c0174eb972ee75b2cf749f9ce))
- add Releases page to display package versions and release notes ([`1508f7e`](https://github.com/petarzarkov/dunx/commit/1508f7e75f59ac3f3e70c8177d702401c38d0328))

### Fixes

- **docs**: give the suite a timeout its own tests can meet ([`57bea24`](https://github.com/petarzarkov/dunx/commit/57bea2499eae22da747b6823867147c474f2133b))
- **schedule,docs**: review follow-ups, and a flaky chart test ([`b1eb147`](https://github.com/petarzarkov/dunx/commit/b1eb147411935949325674e33a425f96b54e2af3))
- **infra**: take @arkv/logger 0.10.2 for the typed-array stall ([`7d71007`](https://github.com/petarzarkov/dunx/commit/7d71007ef2fc8699220130d9821ae5b3e9da53aa))
- **infra**: take @arkv/logger 0.10.1 for the context contract ([`9e48887`](https://github.com/petarzarkov/dunx/commit/9e488874653f852665a1677ecbcaff60ccb398a7))
- **mcp**: answer malformed JSON-RPC instead of dropping it ([`8ce31a5`](https://github.com/petarzarkov/dunx/commit/8ce31a50e2caf9edaa9849fdb908a8480e9de64a))
- **http**: count X-Forwarded-For hops from the right ([`1a4c03d`](https://github.com/petarzarkov/dunx/commit/1a4c03d766dbca8b5be616ec3377e0238c71608c))
- **logo**: rotate the mark 90 degrees so it reads as the d ([`64c155e`](https://github.com/petarzarkov/dunx/commit/64c155e644c70e835c6e85359727f98a93bc6e42))
- update page title for clarity and branding consistency ([`6d95c70`](https://github.com/petarzarkov/dunx/commit/6d95c703d635d82afdcd2bc5ca2637a0af4ebdac))

### Performance

- **core**: spread the request context once, not twice ([`b3a6cd2`](https://github.com/petarzarkov/dunx/commit/b3a6cd270ca7fbc68b0f36016376dc6e410fd63f))

### Refactors

- **docs**: improve formatting and clarity in release notes, RPC, scheduler, and throttle documentation ([`1091b13`](https://github.com/petarzarkov/dunx/commit/1091b1339cee64357c385997f1797099c1e3357a))
- one prototype walker for every marked method ([`1dbfe9e`](https://github.com/petarzarkov/dunx/commit/1dbfe9ef85b6791df7f59194849ae215e2f01969))
- **docs**: update references to package paths, improve clarity, and enhance structure ([`81f1ce9`](https://github.com/petarzarkov/dunx/commit/81f1ce94482e6f4fbe39a0dfafac104940247448))
- improve documentation clarity and enforce voice rules ([`6022cc5`](https://github.com/petarzarkov/dunx/commit/6022cc53861e6f289a0ca707ba3f454d1fb1a3be))

### Documentation

- **research**: the serialization record, and two defects it turned up ([`64e4e16`](https://github.com/petarzarkov/dunx/commit/64e4e1626ea6f2062402876c713643df28d7b16b))
- **research**: defect 3 is a documented decision, not a defect ([`544429f`](https://github.com/petarzarkov/dunx/commit/544429f4adf9cd584cdacdeb3e0be738f6c10033))
- **research**: add the stats record and a fourth Rule 2 move ([`3333ed5`](https://github.com/petarzarkov/dunx/commit/3333ed50b920e1003f775445d7ad2d267b802093))
- research ([`34e0f73`](https://github.com/petarzarkov/dunx/commit/34e0f735032321d3b8ea707d4679b6f619e0910b))

### Other changes

- Add Ko-fi username to FUNDING.yml ([`d4c1bfa`](https://github.com/petarzarkov/dunx/commit/d4c1bfaa4aed6f3d829da6bec73735a596bbe13f))
- Refactor roadmap documentation and remove obsolete files ([`a7d12ca`](https://github.com/petarzarkov/dunx/commit/a7d12cac3a35e68bed064ecdf3ae9acdab6917b8))

## 2.0.1 - 2026-08-14

infra fix NotThenable constraint and move to the return type as NoPromise&lt;T>

## 2.0.0 - 2026-08-10

enableShutdownHooks ends the process, it does not only drain

## 1.3.0 - 2026-08-10

gate publishing behind a release commit, and stop queue workers spinning

### Features

- **queue**: implement background job processing with sandboxed workers ([`fe14c1b`](https://github.com/petarzarkov/dunx/commit/fe14c1bc1132388bf24f04a11f1ffd8ffc92df68))
- add INLINE_WORKER support to consume queues in the web process with unified logging ([`c45d42c`](https://github.com/petarzarkov/dunx/commit/c45d42cf29115d75cee0394445a98763ca676249))

## 1.2.1 - 2026-08-08

### Features

- enhance OpenAPI UI with favicon support and improve static file handling ([`aa5139f`](https://github.com/petarzarkov/dunx/commit/aa5139f3471db2505cc3c84379f620cf48f445e8))

### Fixes

- resolve getWorkers() issue by forwarding connection name in duplicate wrapper ([`e653e95`](https://github.com/petarzarkov/dunx/commit/e653e95a9b18ce140206b949977a2aa6f0f46003))

### Refactors

- update package path handling in coverage report and improve test coverage ([`2e48efe`](https://github.com/petarzarkov/dunx/commit/2e48efe6312c80dc9bb6ca82b27207e609feae8c))

## 1.2.0 - 2026-08-06

### Features

- **restructure**: re organize project ([`f0b67c5`](https://github.com/petarzarkov/dunx/commit/f0b67c5420885eb4ae5ee017adf244926ef10fba))

## 1.1.0 - 2026-08-06

### Features

- **logging**: enhance boot logging to include served routes and gateways; update logger dependency to 0.9.0 ([`ac58be7`](https://github.com/petarzarkov/dunx/commit/ac58be74193cd2b3c612d32c65ee188d7b53b435))

### Documentation

- update CLAUDE.md and ROADMAP.md for module-scoped DI changes; clarify middleware usage in http.md ([`f07045e`](https://github.com/petarzarkov/dunx/commit/f07045e266e36dd0ad42206e154b9deac2a6da98))

## 1.0.1 - 2026-08-05

### Refactors

- improve middleware and guards documentation for clarity and accuracy ([`d91a6dd`](https://github.com/petarzarkov/dunx/commit/d91a6dd72063736cdd1385e869d121410d3a3455))

### Other changes

- enhance ClientAddress test with detailed comments on instance behavior ([`f10a197`](https://github.com/petarzarkov/dunx/commit/f10a197767d13b8886745f5b6d1aaeea2ba6fc41))

## 1.0.0 - 2026-08-05

### Breaking changes

- module-scoped DI with exports, global modules and module middleware ([`22d1f4f`](https://github.com/petarzarkov/dunx/commit/22d1f4f8bb6566de7d331df9d5a50f8b59d7af81))
- **examples**: migrate examples/full to module scoping ([`15e85e3`](https://github.com/petarzarkov/dunx/commit/15e85e3202638e82367c034bf25326b9e1b349c9))
- **http**: resolve global middleware as the app's root sees it ([`943db7d`](https://github.com/petarzarkov/dunx/commit/943db7dd132fc9572f813ab430866a173189b9ac))
- exports sweep across every package, and two resolution fixes ([`a6f2ded`](https://github.com/petarzarkov/dunx/commit/a6f2dedf41f4dacbdea782bfb4cf5b7c7db454f0))
- **core**: a DI scope per module, with exports and global ([`ba9b294`](https://github.com/petarzarkov/dunx/commit/ba9b29487b42ee2c675e601d803bf1c8d7e5da94))

### Features

- **mcp**: report scope and visibility, not a flat graph ([`0e55ffe`](https://github.com/petarzarkov/dunx/commit/0e55ffe537096e4c99de39ff53023f9967665e7c))
- **http**: module-scoped middleware, which is what scoping was for ([`835299d`](https://github.com/petarzarkov/dunx/commit/835299d9ca8f7514698acdfdac81828ca1af12db))
- enhance error handling by introducing ErrorFilter class and updating HttpOptions.onError to accept class instances ([`3731b3f`](https://github.com/petarzarkov/dunx/commit/3731b3f2be7b98439a45c32e7f3f6b7452ec834c))

### Fixes

- **create-app**: two feature dependencies the flat container hid ([`18909b8`](https://github.com/petarzarkov/dunx/commit/18909b8282402ec90725bd9799f885ca19509b0d))

### Refactors

- remove @dunx/queue-dashboard from the generated model dependencies ([`ff407f8`](https://github.com/petarzarkov/dunx/commit/ff407f893c939fd1289f52bbdaa6d2233d2ef4de))
- remove @dunx/queue-dashboard and integrate dashboard functionality into dunx-dashboard ([`673c088`](https://github.com/petarzarkov/dunx/commit/673c08894d45b6e435e2bca35d1b95b966a1e7d8))

### Documentation

- measure the boot cost that was accepted sight unseen ([`5934b16`](https://github.com/petarzarkov/dunx/commit/5934b1612188401744b31713b3a45108c1854ebf))
- rewrite the DI architecture section for the scoped container ([`68ab77a`](https://github.com/petarzarkov/dunx/commit/68ab77a0a7c192667919ef4933398656efd0bc30))
- plan module-scoped DI as P0, and class modules as P1 ([`0c5f3e3`](https://github.com/petarzarkov/dunx/commit/0c5f3e3f31d5990a2c058428cb3c049ffa79f140))
- update roadmap for queue shutdown defects and add api surface consistency feedback ([`7777716`](https://github.com/petarzarkov/dunx/commit/777771666ee8c7bc65dac6b47714feebc2466757))

### Other changes

- delete queue dash ([`50e5349`](https://github.com/petarzarkov/dunx/commit/50e53498bb39cb2467a00f4728f917ad789e88eb))

## 0.9.0 - 2026-08-04

### Features

- enhance documentation and refactor MCP server structure ([`d6945ad`](https://github.com/petarzarkov/dunx/commit/d6945ade6d1e56649bc3f8b5705ebd822b379293))

## 0.8.0 - 2026-08-04

### Features

- refactor queue-dashboard to remove ejs dependency and implement substituteRenderer ([`1080ed7`](https://github.com/petarzarkov/dunx/commit/1080ed711e232a1ef738b1e20f36c98f4638f435))

## 0.7.1 - 2026-08-04

### Other changes

- update examples and create app templates ([`e93eb86`](https://github.com/petarzarkov/dunx/commit/e93eb8692c5ee2d0f5834b1e548d02492083a47e))

## 0.7.0 - 2026-08-04

### Features

- queue dashboard package and infra pagination ([`d7acc41`](https://github.com/petarzarkov/dunx/commit/d7acc41643be424aee6293e8e2066cbe2c9f5f59))

## 0.6.2 - 2026-08-04

### Other changes

- enable some eslint plugins ([`7bb39ef`](https://github.com/petarzarkov/dunx/commit/7bb39efdf4b6484f4553a9ea172543b62dfbc123))

## 0.6.1 - 2026-08-04

### Fixes

- endless loops ([`434c130`](https://github.com/petarzarkov/dunx/commit/434c13023f52415fb07f0a4f0f8b9c81e2ddf9b6))

## 0.6.0 - 2026-08-04

### Features

- http module client ([`2f20e36`](https://github.com/petarzarkov/dunx/commit/2f20e368b22e3b19219ba670817ab0d5a9da9064))

## 0.5.0 - 2026-08-04

### Features

- create app with templates and features ([`6eae745`](https://github.com/petarzarkov/dunx/commit/6eae745b03ca75ac51375572bf05b70a45a0f805))

## 0.4.0 - 2026-08-03

### Features

- actual working mcp, flaky test fix, and cli fix, core now owns Module ([`77c7e6f`](https://github.com/petarzarkov/dunx/commit/77c7e6faacbdf2be368e760718442d02ec061a7d))

### Other changes

- fix mantine default theme pick ([`5bdb8ea`](https://github.com/petarzarkov/dunx/commit/5bdb8eaebcfe0ee94b1732eef648f3e957100671))
- fix mantine charts ([`35ea016`](https://github.com/petarzarkov/dunx/commit/35ea01619464e669540e62bd0debc3386f8da88b))

## 0.3.1 - 2026-08-03

### Features

- **docs**: MIT licence, wider content, framed code blocks and an attributed footer ([`c5a138a`](https://github.com/petarzarkov/dunx/commit/c5a138afaf33813126c0819ce125dbc43ea0e4d0))

## 0.3.0 - 2026-08-03

### Features

- **mcp**: add @dunx/mcp, and publish a full 16-subject benchmark run ([`c5952a1`](https://github.com/petarzarkov/dunx/commit/c5952a1365663192977532f3be5c0b812225a854))
- **bench**: add Django, and measure the server rather than the framework ([`3b896c0`](https://github.com/petarzarkov/dunx/commit/3b896c08b0688f7ab09f6cf182f132f01b663288))

### Fixes

- **docs**: put ?h= back in the contents links ([`6a50fbf`](https://github.com/petarzarkov/dunx/commit/6a50fbf3b63e4adf07cb57fa373a576f050802a2))
- **infra**: listen for errors on the Queue, not only on its client ([`40f8ca4`](https://github.com/petarzarkov/dunx/commit/40f8ca4afa8c35ae7ac32895e7215a7cd6f8f25b))

### Documentation

- settle the MCP static-vs-boot question, and clear four finished roadmap items ([`353be0b`](https://github.com/petarzarkov/dunx/commit/353be0bba657c6161fe8593375d31976feae9d10))
- stop writing the framework's docs in its contributor's voice ([`2b604e6`](https://github.com/petarzarkov/dunx/commit/2b604e60d643bb8e48f4dbdf8e572b74ec2c06a7))

## 0.2.14 - 2026-08-02

### Fixes

- **docs**: point Get started at the introduction, and repair every broken link ([`9af89f9`](https://github.com/petarzarkov/dunx/commit/9af89f9efbbbf761665738c220a4a46185620483))

### Other changes

- **infra**: take @arkv/logger 0.8.2, and correct a wrong prediction ([`770898c`](https://github.com/petarzarkov/dunx/commit/770898ce97cfa17c84e7603281d53ea2b602846f))

## 0.2.13 - 2026-08-02

### Fixes

- **infra**: route queue connection errors to the Logger, not to stderr ([`7e4286b`](https://github.com/petarzarkov/dunx/commit/7e4286bcb4a89246d335e1b30f241f796a86694e))

### Documentation

- **roadmap**: the arkv proposals are implemented as arkv#4 ([`7c25d33`](https://github.com/petarzarkov/dunx/commit/7c25d3375134d403cd53fb2f7298ae179adbaeba))

### Other changes

- sync lockfile after merge ([`7c2e881`](https://github.com/petarzarkov/dunx/commit/7c2e8816ea8ad950dfc58b2a36f03dd0fb54915f))

## 0.2.12 - 2026-08-02

### Features

- **openapi**: ship an offline document generator as a bin ([`1fe2e5d`](https://github.com/petarzarkov/dunx/commit/1fe2e5dfdf590986caf6ad4d78a888907a61fe24))

### Documentation

- **roadmap**: record an MCP server for dunx as an open item ([`3bcb2a5`](https://github.com/petarzarkov/dunx/commit/3bcb2a5c20add60eb9fe8874a46924190d9c12e4))
- split the 2,689-line architecture record into twelve pages ([`19db658`](https://github.com/petarzarkov/dunx/commit/19db658660cfc6433a1981f74fd75ca85290e350))
- trace the lineage to Spring and Angular, not to NestJS ([`b7120d2`](https://github.com/petarzarkov/dunx/commit/b7120d2e1bb9bd63bf4ad51f77302bba7084f012))
- stop publishing absolute home paths ([`c132849`](https://github.com/petarzarkov/dunx/commit/c132849f98de87a9969ee7e947a22427382256f8))

## 0.2.11 - 2026-08-02

### Features

- **http**: add correlate opt-out, fix the page-ui flake and queue shutdown ([`9381f19`](https://github.com/petarzarkov/dunx/commit/9381f19d4881eb1331400b3c8a72bce6d5ea4b7f))
- **http**: make the not-found guard posture a choice, keeping the current default ([`8bc51c6`](https://github.com/petarzarkov/dunx/commit/8bc51c6b950829983c01a4c9630b9f81fd8e8992))

### Fixes

- **core**: say which module was configured twice, and document the union ([`1d871ab`](https://github.com/petarzarkov/dunx/commit/1d871ab7888080cf30d666663c58fd56ee3355fa))

### Other changes

- format after merge ([`ccff892`](https://github.com/petarzarkov/dunx/commit/ccff892751ad23a62038b08e34ec0c58be9e2246))
- correlate opt-out, page-ui flake, queue shutdown ([`76c68cf`](https://github.com/petarzarkov/dunx/commit/76c68cf9100f7b718e54215cf9a05598e6414fe5))

## 0.2.10 - 2026-08-02

### Features

- **http**: pass relayResubscribe through HttpOptions ([`790745e`](https://github.com/petarzarkov/dunx/commit/790745e8dc345468783cf1020afc0811fcf93a8c))

## 0.2.9 - 2026-08-02

### Features

- **bench**: add Gin, net/http, Axum and Spring Boot subjects ([`7d0131a`](https://github.com/petarzarkov/dunx/commit/7d0131ab4affca7ed9069824e3f073c6e6d73871))
- **http**: add @ApiHidden, and stop documenting the auth wildcard mount ([`744a1de`](https://github.com/petarzarkov/dunx/commit/744a1deab9ef46df63cd50dc0107b64e844235fc))

### Documentation

- tell consumers to keep every @dunx package on one version ([`e4250c1`](https://github.com/petarzarkov/dunx/commit/e4250c112276f2fb3d7610838fad716203f9910d))
- **auth**: point betterAuthDocument at forRootAsync, which already works ([`8aa6119`](https://github.com/petarzarkov/dunx/commit/8aa61199a9b204ddaa1b2c828391a30d1b60625c))

### Other changes

- cross-language benchmark subjects ([`badf612`](https://github.com/petarzarkov/dunx/commit/badf6125d698cb4968416afda52052e748288ba7))

## 0.2.8 - 2026-08-02

### Fixes

- **auth**: make OpenApiCapableAuth accept a real instance, correct the drizzle doc ([`be5c554`](https://github.com/petarzarkov/dunx/commit/be5c554dfb5ff43fa20f54f536ab2c2c04949bce))
- **openapi**: stop re-prefixing contributed paths ([`a6b7803`](https://github.com/petarzarkov/dunx/commit/a6b7803d3d83bcb276d00458abe851d56aecd1eb))
- **core**: allow overriding a self-bound class, and stop two misleading errors ([`5cac915`](https://github.com/petarzarkov/dunx/commit/5cac915c1ab3582fa16d4f21e57e20ed9d4cc365))

### Documentation

- **roadmap**: record seven findings from porting the template ([`3497a4c`](https://github.com/petarzarkov/dunx/commit/3497a4c1805c0052baa215e0a9e51f1a7018cd5d))

## 0.2.7 - 2026-08-02

### Features

- **docs**: draw the request lifecycle as nesting, and add motion ([`417cee6`](https://github.com/petarzarkov/dunx/commit/417cee6205c6f4bec87c1a4c13fe49f4c3155aef))
- **openapi**: put the explorer behind ./ui, and turn on build splitting ([`e8fe0ec`](https://github.com/petarzarkov/dunx/commit/e8fe0ecfeed8d9864acb0a7f8be7b3efa44dd0ae))

### Documentation

- **roadmap**: record what the design pass delivered ([`43789d7`](https://github.com/petarzarkov/dunx/commit/43789d70fb5c18d8b30f37e8691edb0ecd204920))

### Other changes

- openapi explorer behind ./ui, build splitting on ([`19a2489`](https://github.com/petarzarkov/dunx/commit/19a2489e4ed4c61972f126165182e2ffb312b3c0))

## 0.2.6 - 2026-08-02

### Fixes

- **infra**: drop the false ioredis advice, default colour to Bun.enableANSIColors ([`cd8b5d7`](https://github.com/petarzarkov/dunx/commit/cd8b5d7cfc841e2df73210180c074f97c896ce66))
- **release**: sync bun.lock in the version commit ([`1a12271`](https://github.com/petarzarkov/dunx/commit/1a1227167f98a38c9462d0a5fc90e73c4a8bcd92))

### Performance

- **docs**: split the model per route, and prove the explorer renders responses ([`c4a1888`](https://github.com/petarzarkov/dunx/commit/c4a18883d7b726ee1193218e33585bdd2c1c810d))

### Other changes

- docs bundle split, and settle the ioredis, auth-name, versioning and arkv decisions ([`e4642a7`](https://github.com/petarzarkov/dunx/commit/e4642a7e86968bdeed5659b1c6941fbbff55d080))
- split the docs model per route ([`35bc952`](https://github.com/petarzarkov/dunx/commit/35bc95224b432dd9f3eaf2dbab3c34a016c312be))

## 0.2.5 - 2026-08-02

### Documentation

- **roadmap**: record that the explorer does not render response bodies ([`7cdef7d`](https://github.com/petarzarkov/dunx/commit/7cdef7db7f3dd4c9f8b443e0c9b779b06920c6e4))

### Other changes

- release version bump ([`fca14d6`](https://github.com/petarzarkov/dunx/commit/fca14d69e525b2d999f3ce664e997803a8748674))

## 0.2.4 - 2026-08-02

### Fixes

- **bench**: refuse to run when oha is missing instead of degrading silently ([`01e6d5c`](https://github.com/petarzarkov/dunx/commit/01e6d5cfb9034683005aa5f606270e6429179580))

### Other changes

- release version bump ([`556a41f`](https://github.com/petarzarkov/dunx/commit/556a41fcb88d3cab64da6622b70afeadab1a54a9))

## 0.2.3 - 2026-08-02

### Other changes

- release version bump ([`5f284d7`](https://github.com/petarzarkov/dunx/commit/5f284d7638118b439fd90cb51d108dfbe002e917))
- HTTP, infra and testing fixes ([`db2a7da`](https://github.com/petarzarkov/dunx/commit/db2a7da9cf70f443151e458dc0d9723d3e4a6e34))

## 0.2.2 - 2026-08-02

### Fixes

- **http,infra,testing**: request-id validation, error mapper, drizzle options ([`764d248`](https://github.com/petarzarkov/dunx/commit/764d248f783ff0711dd0df6dbd588b5bcf80179e))

### Other changes

- release 0.2.1 version bump ([`af8763a`](https://github.com/petarzarkov/dunx/commit/af8763a0d9318c6254f47c39ab1b04da729b6454))
- OpenAPI response schemas, ApiDoc composition, forRootAsync ([`bd1c712`](https://github.com/petarzarkov/dunx/commit/bd1c712ccd741a937c9cd7c5675514a6d39321e3))

## 0.2.1 - 2026-08-02

### Features

- **openapi**: document response bodies, compose @ApiDoc, and add forRootAsync ([`82a5e3c`](https://github.com/petarzarkov/dunx/commit/82a5e3cd852167c98c8363848570a392c8716d4b))
- **docs**: put the speed panel first, and record cross-language subjects ([`d1d06b0`](https://github.com/petarzarkov/dunx/commit/d1d06b04bc5c1dd555c752a055cfb64bbf5b11d2))
- **docs**: group the guide nav into sections ([`4d67d25`](https://github.com/petarzarkov/dunx/commit/4d67d25dfea0b22ce29ee6af8f797e5d5a4f61b3))
- **docs**: the "N times faster" panel, computed from the run ([`a1de469`](https://github.com/petarzarkov/dunx/commit/a1de469b20bd20f7bc8e72b00aa47be5e6bb6b55))

### Fixes

- publish caret peer ranges, enforce max-lines, unblock create-app in a git dir ([`cef9ed4`](https://github.com/petarzarkov/dunx/commit/cef9ed4b14bd1a42606c5efc3f8827e0ae2fc9fd))

### Documentation

- **roadmap**: add the porting findings to the index ([`d589cf5`](https://github.com/petarzarkov/dunx/commit/d589cf518c7a6a384f334e99a653c55330fc2931))
- **roadmap**: 22 findings from porting nestjs-template onto published dunx ([`2b80eb8`](https://github.com/petarzarkov/dunx/commit/2b80eb82102bde472f78369c39f640f5d304b092))
- one roadmap file per open item, and measure AsyncLocalStorage ([`a2f9337`](https://github.com/petarzarkov/dunx/commit/a2f93374774f4ff754033506285bb79fb7507e9f))

### Other changes

- packaging, lint and create-app fixes ([`9c47a1d`](https://github.com/petarzarkov/dunx/commit/9c47a1d8459cbd8296913b57c80f1a13fa4a7a2a))

## 0.2.0 - 2026-08-02

### Features

- **openapi,auth**: merge Better Auth's schema into the app's document ([`c659aae`](https://github.com/petarzarkov/dunx/commit/c659aaeb38cd3dd7a7dd26a03df2e195afa0126f))
- **docs**: syntax highlighting everywhere, with no highlighter in the bundle ([`cde1dc8`](https://github.com/petarzarkov/dunx/commit/cde1dc8c3ff585a2f3a66c39b3fc057dc9ddb46a))

### Fixes

- **docs**: create the generated directory before writing into it ([`b345680`](https://github.com/petarzarkov/dunx/commit/b3456808464613716f208725bb68742353df138a))

## 0.1.1 - 2026-08-02

### Breaking changes

- rename @dunx/compiler to @dunx/transform ([`d437094`](https://github.com/petarzarkov/dunx/commit/d437094ff72c6545984825118688410ce975e825))

### Features

- **infra**: consume queues inside a container that already exists ([`804434b`](https://github.com/petarzarkov/dunx/commit/804434b888c95001f589bf590746d747622ddc02))
- **docs**: a guide tree, separate from the repo's own reference docs ([`3f88448`](https://github.com/petarzarkov/dunx/commit/3f88448ea27ba4e8c6e2f19b3a08144caeb2d3e4))
- **create-app**: scaffold a new dunx app - roadmap item 2 ([`5a9ab03`](https://github.com/petarzarkov/dunx/commit/5a9ab039c104f86c4f20ae888d1cf91deefec605))
- **docs**: reference the examples from the landing page ([`24dbb76`](https://github.com/petarzarkov/dunx/commit/24dbb76c58233fc8ecf3942db0eda1be5d0b7a82))
- **examples**: a ladder of examples - minimal, databases, testing, full ([`5cd2bd9`](https://github.com/petarzarkov/dunx/commit/5cd2bd93896e2ef9b07ceb5a854a456ebe85bea4))
- **docs**: a logo - the wordmark's own `n` sheltering its `x` ([`411f365`](https://github.com/petarzarkov/dunx/commit/411f3651aa7c7f99bf29bdfb576e0030920f8b4c))
- **docs**: deepen the landing page - code tour, request lifecycle, and the losses ([`3c904dd`](https://github.com/petarzarkov/dunx/commit/3c904dd67b94d9e82e2e456ffb06c7983e43d7dd))
- **docs**: a real landing page - full-width hero, stat band, feature grid, footer ([`8fe1c77`](https://github.com/petarzarkov/dunx/commit/8fe1c7745af80119fe0ad49eaf7a9992042de2bb))
- **infra**: add a synchronous SQLite mode alongside the async one ([`1fb99e6`](https://github.com/petarzarkov/dunx/commit/1fb99e6803237b5b0be5a19beea4ca05d39c6e01))
- **openapi**: replace the hand-written docs page with a real Mantine UI ([`12b2d44`](https://github.com/petarzarkov/dunx/commit/12b2d443a34995fda5a0cb11f9ed1583ca953ff9))
- **docs**: fix search anchors, trim repo-setup sections, switch to Vite ([`850a9f2`](https://github.com/petarzarkov/dunx/commit/850a9f2f53ff72bd5effa6f16d9d8da83c354a5c))
- **bench**: add NestJS subjects on the Express and Fastify adapters ([`22615ad`](https://github.com/petarzarkov/dunx/commit/22615ad71577132d533dca3ec30ebf543b37d381))
- **validation**: implement validation cost harness and reporting ([`d7dc020`](https://github.com/petarzarkov/dunx/commit/d7dc020e6201c7bcb260fe8dde0c68c2b4909aef))
- **testing**: add testing package with createTestApp and createTestServer ([`1537362`](https://github.com/petarzarkov/dunx/commit/153736229b5f150256c055b1f6f9c902446c7f34))
- add benchmarks page and related components ([`00c5d26`](https://github.com/petarzarkov/dunx/commit/00c5d26a89cff05121954f44d228c40cdc4162be))
- docs, bench, logger, default middleware, update example, ci ([`59bc37e`](https://github.com/petarzarkov/dunx/commit/59bc37eb28b9ad45f283eb65ac93839b5a2ae61a))
- unify ([`9880d44`](https://github.com/petarzarkov/dunx/commit/9880d446e2d97918f8f3bfe490865cc512f90fa9))
- wire it all up ([`fad4a2f`](https://github.com/petarzarkov/dunx/commit/fad4a2f7c2cabb648051703d48ea71334be0f119))
- add http, compiler, update core, update example ([`cf2d63f`](https://github.com/petarzarkov/dunx/commit/cf2d63f8fc4c7b905e8caf1815a27f3003b63b8d))
- add core DI functionality and example app to test it and wire it all together ([`72e93fd`](https://github.com/petarzarkov/dunx/commit/72e93fd6cbe46e706e9ff641a4f0137878a0d5d1))
- add an example package ([`d086a11`](https://github.com/petarzarkov/dunx/commit/d086a11166636fb69782621ebbcc00deff6c3c5e))

### Fixes

- declare Apache-2.0, which is what the LICENSE files actually are ([`107747c`](https://github.com/petarzarkov/dunx/commit/107747cda7c20c59b5aee263bf75b90649dce5d7))
- **scripts**: the dash guard could not see untracked files ([`d8a2cab`](https://github.com/petarzarkov/dunx/commit/d8a2cabe9a22671c7cf9c9c6c090a35c84004bf7))
- **docs**: a guard does not return false, and does not stop construction ([`94d4045`](https://github.com/petarzarkov/dunx/commit/94d4045215c7fca8b69283b1a6814d232a1a5ca0))
- **release**: unpin @dunx/infra's peer, and stop process.exit from causing it ([`73185da`](https://github.com/petarzarkov/dunx/commit/73185dae0f0ef15d0951f51dda07817774d4b900))
- **release**: actually increment the publish counter ([`dc0a19a`](https://github.com/petarzarkov/dunx/commit/dc0a19ab2e03cc6ecc4e3bbde3eb268523cdc6d8))
- **release**: make first-publish resumable and pace it past npm's rate limit ([`420c172`](https://github.com/petarzarkov/dunx/commit/420c172eed6e1ed7c2e0b7e7e8aca20ebaf65e12))
- **release**: the first-publish script could not do 2FA, and npm was dropping the CLI's bin ([`3eca551`](https://github.com/petarzarkov/dunx/commit/3eca551d73d212dacca38ae56f1b49c42ffc08a4))
- **http**: retry a websocket relay's boot subscribe ([`eb6a9c1`](https://github.com/petarzarkov/dunx/commit/eb6a9c1b8fc62fd939e1dcab563c2fc6327910c9))
- **docs**: landing page on a phone ([`56a5a98`](https://github.com/petarzarkov/dunx/commit/56a5a9811c4ddab19277c818e57fd8453bea7ff8))
- ensure public directory exists before copying assets ([`29dd8ef`](https://github.com/petarzarkov/dunx/commit/29dd8efd0bdd302f862faaa1f66474d6dd1db22c))
- **core**: bound findNestedError, and rewrite Rule 1 around reuse ([`4639169`](https://github.com/petarzarkov/dunx/commit/463916929d710556e78be24843980f7519a16266))

### Performance

- **http,core**: cut request-logging overhead, and fix the harness that inflated it ([`6f25baa`](https://github.com/petarzarkov/dunx/commit/6f25baaf0241c34b59fb4a425ec1f057194cc2a5))

### Refactors

- @dunx/core and @dunx/http are peerDependencies - roadmap item 1 ([`53aba4d`](https://github.com/petarzarkov/dunx/commit/53aba4dd3757d237c65abee5b283c0f70088cf16))
- back Logger with @arkv/logger instead of a port ([`1544eca`](https://github.com/petarzarkov/dunx/commit/1544eca0434c9400ae00073d9cb4a35d9cdcf330))

### Documentation

- correct two CLAUDE.md entries the contributing pass found stale ([`b557424`](https://github.com/petarzarkov/dunx/commit/b55742462f4abf4b6f905c83e096009095b3c11c))
- contributing guide, PR template and issue templates ([`50d99e4`](https://github.com/petarzarkov/dunx/commit/50d99e4df1b9f426b5cf91974ecd8492dbb7a60d))
- **guide**: configuration, logging, database, queues, auth, files and images ([`965b962`](https://github.com/petarzarkov/dunx/commit/965b96261ccae2f54b3ad8f97099cb3b3764f07b))
- **guide**: introduction, first steps, providers, modules, controllers ([`cb9ca5e`](https://github.com/petarzarkov/dunx/commit/cb9ca5ededd43b096a386003499ec7a9f8ae7b32))
- **guide**: validation, middleware and guards, websockets, openapi, testing ([`9a8ae8e`](https://github.com/petarzarkov/dunx/commit/9a8ae8e0fda0d105b94c99f62f302a6e82f74390))
- **roadmap**: record in-process worker composition as fixed ([`85793b4`](https://github.com/petarzarkov/dunx/commit/85793b4b288fbfb628817c3ae9e7ce168d8a4d17))
- say what the dash rule means when the character is the subject ([`5964327`](https://github.com/petarzarkov/dunx/commit/596432787181c49790d175bfe015d16f182cbefe))
- record the logo system and the concepts that failed ([`48afecd`](https://github.com/petarzarkov/dunx/commit/48afecd6bb6b912f1f572d916f049247aadaf770))
- **roadmap**: record the topological build, and what peers still need ([`eeefbac`](https://github.com/petarzarkov/dunx/commit/eeefbace204da024077255751d805c70edc68267))
- correct the db layer, the Date trap, and the stale tables ([`bd63c75`](https://github.com/petarzarkov/dunx/commit/bd63c75156bb6ede811afa6f4d04413555d7acfb))

### Other changes

- contributing documentation ([`a8f524f`](https://github.com/petarzarkov/dunx/commit/a8f524fdf82f3b7fb40be2e541a44395ebdcda52))
- enable the version bump and publish step ([`1f773de`](https://github.com/petarzarkov/dunx/commit/1f773de3a5f173f7e48c96ba4b55313c90fc7952))
- infrastructure guides ([`4885ffb`](https://github.com/petarzarkov/dunx/commit/4885ffb3e3d15d02fb64bcf8327207a84d01ecea))
- fundamentals guides ([`f32dd7f`](https://github.com/petarzarkov/dunx/commit/f32dd7fd1fa1bb1cb8ea499840bef99144d80ab8))
- format the HTTP-layer guides ([`8d2f222`](https://github.com/petarzarkov/dunx/commit/8d2f222587cef902b50b8ce0fd1c31506c8528c5))
- HTTP-layer guides ([`3215313`](https://github.com/petarzarkov/dunx/commit/3215313103d236d97f8dfe56a4667938962cf917))
- format the deployment guide ([`788f9a9`](https://github.com/petarzarkov/dunx/commit/788f9a97c9dfde8643b7ed13cfea65ee2597f3d3))
- remove every em and en dash, and add a rule plus a guard ([`288e64d`](https://github.com/petarzarkov/dunx/commit/288e64da005df3d078408571f8fdd6a2357e6420))
- format the manifests after the repository.url normalisation ([`3ab7b19`](https://github.com/petarzarkov/dunx/commit/3ab7b193808f6ef3514ac8ee24e9b9fc35e25a5d))
- **release**: version 0.1.0 and a script for the first publish ([`f04c5cf`](https://github.com/petarzarkov/dunx/commit/f04c5cf90ea9c0e0ce9e3d71ce2a9951b0a34f9b))
- the clean run - idle machine, every baseline inside the noise floor ([`ff4c579`](https://github.com/petarzarkov/dunx/commit/ff4c579102d615d01ec44db1c5b5765ca09e8089))
- the examples ladder ([`3435dd4`](https://github.com/petarzarkov/dunx/commit/3435dd4bf83729894c548f99ce3fa0fc3bcf4ea0))
- publish the run that includes both NestJS subjects ([`9d8b456`](https://github.com/petarzarkov/dunx/commit/9d8b456a3b8a5ebb374378a8047196dfc1533ea3))
- the dunx logo ([`a0ed495`](https://github.com/petarzarkov/dunx/commit/a0ed495220adeff3104f09a482ae288cb8d025d1))
- topological workspace build, and fix the NestJS entrypoint collision ([`bedda97`](https://github.com/petarzarkov/dunx/commit/bedda971119af1036e1d86e690e65a17b6ca3f0e))
- request-logging overhead and the harness pipe fix ([`610ce58`](https://github.com/petarzarkov/dunx/commit/610ce58fdced54e3ffcce48e7e6f970175f120dc))
- synchronous SQLite mode ([`d833379`](https://github.com/petarzarkov/dunx/commit/d833379b0a0745c2aa849b05b4834001addc3362))
- real OpenAPI UI bundle ([`b77b199`](https://github.com/petarzarkov/dunx/commit/b77b199e14f7355b4b673d5cd051797dbf1858c0))
- docs site search, content trimming, and Vite ([`e6da4ac`](https://github.com/petarzarkov/dunx/commit/e6da4acc7c05ce6c8205fc40aa083d8a25afe526))
- Add script to regenerate results tables in README from benchmark results ([`6d464e8`](https://github.com/petarzarkov/dunx/commit/6d464e889d7117617dd72f57ecaefefe6a18a1b5))
- savepoint ([`e25b127`](https://github.com/petarzarkov/dunx/commit/e25b127a780007d90717c268201742b1adb3efec))
- yo ([`244734f`](https://github.com/petarzarkov/dunx/commit/244734f4160ac0190a6a19fbcd670a004ca475a7))
- fixes ([`9e7a293`](https://github.com/petarzarkov/dunx/commit/9e7a293e9122af6d0112794de3f86169636d3eb7))
- xxx ([`d0c198a`](https://github.com/petarzarkov/dunx/commit/d0c198ac295942eb50ee94555ba11d508bf0f303))
- add pre commit hook and format docs ([`726295c`](https://github.com/petarzarkov/dunx/commit/726295c9e85b8475b3258f76763a18121b77b4b9))
- update concerns in architecture doc ([`27ab0a8`](https://github.com/petarzarkov/dunx/commit/27ab0a846b2b2b2809b8325a9c5e6df0f24ab4d8))
- add handoff skills ([`6573309`](https://github.com/petarzarkov/dunx/commit/65733099803285d7f3205ca4fb4bc922df83b2ce))
- initial ([`519c155`](https://github.com/petarzarkov/dunx/commit/519c155743468fefa4843b3e49a5618ca811ea23))
- Initial commit ([`4536ef0`](https://github.com/petarzarkov/dunx/commit/4536ef095b51ca01a9293ef28b9b2a5647694eb2))
