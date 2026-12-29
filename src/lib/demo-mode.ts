/**
 * Whether to use the demo log in and sample data instead of real services.
 * Always on in `pnpm dev`. A build has it only when VITE_DEMO is "true", so a
 * real deployment never has it by accident.
 */
export const isDemo: boolean =
  import.meta.env.DEV || import.meta.env.VITE_DEMO === "true"
