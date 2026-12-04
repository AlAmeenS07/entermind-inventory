/**
 * Password service interface
 *
 * Hashes and verifies passwords.
 */

export interface IPasswordService {
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash: string): Promise<boolean>;
}
