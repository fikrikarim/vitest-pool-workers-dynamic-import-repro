# Reproduction: `exports.default.fetch()` fails when handler uses dynamic `import()`

Related issue: https://github.com/cloudflare/workers-sdk/issues/5387

## Reproduce

```sh
pnpm install
pnpm test
```

## Setup

A worker with a dynamic `import()` in its fetch handler:

```ts
// src/index.ts
export default {
  async fetch(request: Request): Promise<Response> {
    const { greet } = await import("./components/greeting");
    return new Response(greet("World"));
  },
};
```

A test calling `exports.default.fetch()`:

```ts
// test/index.spec.ts
import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

it("exports.default.fetch() with dynamic import in handler", async () => {
  const response = await exports.default.fetch("https://example.com/");
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("Hello, World!");
});
```

## Error

```
workerd/io/io-context.c++:435: info: uncaught exception; exception = workerd/io/io-context.c++:1385: failed: jsg.Error: The Workers runtime canceled this request because it detected that your Worker's code had hung and would never generate a response. Refer to: https://developers.cloudflare.com/workers/observability/errors/
stack: 1022ba5a0 102e30df0 102e3193b 104af780b 102c997c0 102c99c2c
workerd/io/worker.c++:2446: info: uncaught exception; source = Uncaught (in promise); stack = Error: Cannot perform I/O on behalf of a different Durable Object. I/O objects (such as streams, request/response bodies, and others) created in the context of one Durable Object cannot be accessed from a different Durable Object in the same isolate. This is a limitation of Cloudflare Workers which allows us to improve overall performance. (I/O type: $_0)
Error sending to pool inside runner: Error: Cannot perform I/O on behalf of a different Durable Object. I/O objects (such as streams, request/response bodies, and others) created in the context of one Durable Object cannot be accessed from a different Durable Object in the same isolate. This is a limitation of Cloudflare Workers which allows us to improve overall performance. (I/O type: SpanParent)
    at runInStub (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/@cloudflare+vitest-pool-workers@0.13.1_@vitest+runner@4.1.0_@vitest+snapshot@4.1.0_vite_79d0099e6548c2b4a0c451da7d533dce/node_modules/@cloudflare/vitest-pool-workers/dist/worker/lib/cloudflare/test-internal.mjs:107:30)
    at runInRunnerObject (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/@cloudflare+vitest-pool-workers@0.13.1_@vitest+runner@4.1.0_@vitest+snapshot@4.1.0_vite_79d0099e6548c2b4a0c451da7d533dce/node_modules/@cloudflare/vitest-pool-workers/dist/worker/lib/cloudflare/test-internal.mjs:144:9)
    at post (index.mjs:787:78)
    at send (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/index.Chj8NDwU.js:48:32)
    at handler (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/index.Chj8NDwU.js:80:10)
    at _call (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/index.Chj8NDwU.js:85:15)
    at sendCall (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/index.Chj8NDwU.js:118:33)
    at Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/rpc.MzXet3jl.js:127:19
    at withSafeTimers (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/rpc.MzXet3jl.js:91:10)
    at Proxy.safeSendCall (Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/node_modules/.pnpm/vitest@4.1.0_vite@8.0.0_esbuild@0.27.3_/node_modules/vitest/dist/chunks/rpc.MzXet3jl.js:126:37) {
  m: 'onUnhandledError',
  a: [
    [Object: null prototype] {
      stack: 'Error: Cannot perform I/O on behalf of a different Durable Object. I/O objects (such as streams, request/response bodies, and others) created in the context of one Durable Object cannot be accessed from a different Durable Object in the same isolate. This is a limitation of Cloudflare Workers which allows us to improve overall performance. (I/O type: RefcountedFulfiller)',
      message: 'Cannot perform I/O on behalf of a different Durable Object. I/O objects (such as streams, request/response bodies, and others) created in the context of one Durable Object cannot be accessed from a different Durable Object in the same isolate. This is a limitation of Cloudflare Workers which allows us to improve overall performance. (I/O type: RefcountedFulfiller)',
      constructor: 'Function<Error>',
      name: 'Error',
      toString: 'Function<toString>',
      VITEST_TEST_NAME: undefined,
      VITEST_TEST_PATH: '/Users/fikri.karim/workspace/vitest-pool-workers-ssr-repro/test/index.spec.ts'
    },
    'Unhandled Rejection'
  ],
  t: 'q',
  i: 'mqlCiAikU8KdCWkgSRMF6'
}
```

## Versions

- `@cloudflare/vitest-pool-workers`: 0.13.1
- `vitest`: 4.1.0
- `vite`: 8.0.0
