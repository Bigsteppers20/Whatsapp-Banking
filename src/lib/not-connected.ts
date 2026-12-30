/**
 * Stands in for every call to a service that is not connected yet, so
 * production builds show "could not be loaded" instead of sample data.
 */
export function notConnected(service: string) {
  return async (): Promise<never> => {
    throw new Error(`The ${service} service is not connected`)
  }
}
