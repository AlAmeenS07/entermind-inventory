export interface IHealthService {
  // Throws with the real reason: used at startup, where any failure must stop the process.
  checkDatabase(): Promise<void>;
  // Never throws: used by the health endpoint, which reports "down" instead of failing.
  isDatabaseUp(): Promise<boolean>;
}
