/**
 * Demo passwordless login (coach / adhérent / box).
 * Allowed in development by default; production requires ALLOW_DEMO_LOGIN=true.
 */
export function isDemoLoginEnabled(): boolean {
  if (process.env.ALLOW_DEMO_LOGIN === "true") return true;
  if (process.env.ALLOW_DEMO_LOGIN === "false") return false;
  return process.env.NODE_ENV !== "production";
}
