/**
 * Duplicate idempotency key error
 *
 * Thrown by the repository when another request already stored a reservation with the same
 * user and key (a retry that raced the original). Not an API error: the service catches it
 * and returns the original reservation instead.
 */

export class DuplicateIdempotencyKeyError extends Error {
  constructor() {
    super('A reservation with this idempotency key already exists');
    this.name = 'DuplicateIdempotencyKeyError';
  }
}
