import { describe, expect, it } from "vitest";
import { isDemoLoginEnabled } from "@/lib/auth/demo";

describe("isDemoLoginEnabled", () => {
  it("is on by default outside production", () => {
    expect(
      isDemoLoginEnabled({ NODE_ENV: "development" } as NodeJS.ProcessEnv),
    ).toBe(true);
  });

  it("is off by default in production", () => {
    expect(
      isDemoLoginEnabled({ NODE_ENV: "production" } as NodeJS.ProcessEnv),
    ).toBe(false);
  });

  it("stays off in production even if ALLOW_DEMO_LOGIN=true", () => {
    expect(
      isDemoLoginEnabled({
        NODE_ENV: "production",
        ALLOW_DEMO_LOGIN: "true",
      } as NodeJS.ProcessEnv),
    ).toBe(false);
  });

  it("can be forced off in development", () => {
    expect(
      isDemoLoginEnabled({
        NODE_ENV: "development",
        ALLOW_DEMO_LOGIN: "false",
      } as NodeJS.ProcessEnv),
    ).toBe(false);
  });
});
