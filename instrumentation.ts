/**
 * Next.js instrumentation hook — runs once at server startup. We use it to
 * ensure the better-auth SQLite schema is up-to-date before the app accepts
 * requests.
 *
 * The work lives in `instrumentation-node.ts`. We bail out only for the Edge
 * runtime (rather than requiring `NEXT_RUNTIME === "nodejs"`, which is not
 * always set) so the Edge bundle never resolves native modules like
 * better-sqlite3, while migrations still run whenever we are not on Edge.
 */
export async function register() {
  // Skip auth initialization during `next build`; it should only happen once the
  // runtime server starts handling requests.
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.NEXT_RUNTIME === "edge") return;

  const { registerNode } = await import("./instrumentation-node");
  await registerNode();
}
