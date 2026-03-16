export default {
  async fetch(request: Request): Promise<Response> {
    // Dynamic import inside fetch handler triggers Vite's SSR module
    // resolution, which crosses the Durable Object boundary.
    const { greet } = await import('./components/greeting');

    return new Response(greet('World'));
  },
};
