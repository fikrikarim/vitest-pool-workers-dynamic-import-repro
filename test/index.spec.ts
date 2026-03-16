import { exports } from 'cloudflare:workers';
import { expect, it } from 'vitest';

it('exports.default.fetch() with dynamic import in handler', async () => {
  const response = await exports.default.fetch('https://example.com/');
  expect(response.status).toBe(200);
  expect(await response.text()).toBe('Hello, World!');
});
