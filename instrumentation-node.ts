/**
 * Node.js-only startup work, loaded from `instrumentation.ts` when
 * `NEXT_RUNTIME === "nodejs"`. Kept in a separate module so the Edge
 * instrumentation bundle never pulls in native deps like better-sqlite3.
 */
export async function registerNode() {
  const [{ getAuth }, { ensureSystemDbs }] = await Promise.all([
    import("./lib/auth"),
    import("./lib/couch"),
  ]);

  await Promise.all([
    getAuth().$context.then((ctx) => ctx.runMigrations()),
    ensureSystemDbs(),
  ]);
}
