// bcrypt work factor: each +1 doubles hashing time. 12 is ~250 ms, slow enough to resist brute force.
export const BCRYPT_SALT_ROUNDS = 12;
