import "server-only";

/**
 * Local development only: lets stubbed verification providers approve instantly so the
 * flows can be exercised. Never active in production builds.
 */
export function devAutoVerifyEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.DEV_AUTO_VERIFY === "true";
}
