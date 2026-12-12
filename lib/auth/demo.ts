/**
 * Demo passwordless login (coach / adhérent / box).
 * Allowed in development by default; production requires ALLOW_DEMO_LOGIN=true.
 */
export function isDemoLoginEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.ALLOW_DEMO_LOGIN === "true") return true;
  if (env.ALLOW_DEMO_LOGIN === "false") return false;
  return env.NODE_ENV !== "production";
}
