/**
 * Health repository interface
 *
 * ping() resolves when the database answers and rejects with the driver error when it does not.
 */

export interface IHealthRepository {
  ping(): Promise<void>;
}
