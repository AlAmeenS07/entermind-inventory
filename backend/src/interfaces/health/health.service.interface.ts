/**
 * Health service interface
 *
 * - checkDatabase(): throws with the real reason; used at startup, where any failure must stop the process.
 * - isDatabaseUp(): never throws; used by the health endpoint, which reports "down" instead of failing.
 */

export interface IHealthService {
  checkDatabase(): Promise<void>;
  isDatabaseUp(): Promise<boolean>;
}
