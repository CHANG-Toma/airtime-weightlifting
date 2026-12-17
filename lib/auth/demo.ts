/**
 * Demo passwordless login (coach / adhérent).
 * Autorisé hors production par défaut. Jamais en production (même avec
 * ALLOW_DEMO_LOGIN) : trop risqué pour des données club / mineurs.
 */
export function isDemoLoginEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (env.NODE_ENV === "production") return false;
  if (env.ALLOW_DEMO_LOGIN === "false") return false;
  if (env.ALLOW_DEMO_LOGIN === "true") return true;
  return true;
}
