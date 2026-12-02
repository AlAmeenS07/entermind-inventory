export interface IHealthRepository {
  // Resolves when the database answers; rejects with the driver error when it does not.
  ping(): Promise<void>;
}
