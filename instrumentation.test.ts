import { afterEach, describe, expect, it, vi } from "vitest";

const runMigrations = vi.fn();
const getAuth = vi.fn(() => ({
  $context: Promise.resolve({
    runMigrations,
  }),
}));
const ensureSystemDbs = vi.fn();

vi.mock("./lib/auth", () => ({
  getAuth,
}));

vi.mock("./lib/couch", () => ({
  ensureSystemDbs,
}));

afterEach(() => {
  getAuth.mockClear();
  runMigrations.mockClear();
  ensureSystemDbs.mockClear();
  delete process.env.NEXT_RUNTIME;
  delete process.env.NEXT_PHASE;
});

describe("instrumentation register", () => {
  it("runs better-auth migrations even when NEXT_RUNTIME is not set", async () => {
    const { register } = await import("./instrumentation");

    await register();

    expect(getAuth).toHaveBeenCalledTimes(1);
    expect(runMigrations).toHaveBeenCalledTimes(1);
  });

  it("skips better-auth initialization during production builds", async () => {
    process.env.NEXT_PHASE = "phase-production-build";

    const { register } = await import("./instrumentation");

    await register();

    expect(getAuth).not.toHaveBeenCalled();
    expect(runMigrations).not.toHaveBeenCalled();
  });

  it("skips initialization in the Edge runtime", async () => {
    process.env.NEXT_RUNTIME = "edge";

    const { register } = await import("./instrumentation");

    await register();

    expect(getAuth).not.toHaveBeenCalled();
    expect(ensureSystemDbs).not.toHaveBeenCalled();
  });
});
