/**
 * Login Replay Attack Protection
 * Blacklists JWT tokens on logout so they cannot be reused
 * even if stolen, until they naturally expire.
 * 
 * In production, replace this Map with Redis for persistence
 * across server restarts and multiple instances.
 */
const blacklist = new Map();

export const blacklistToken = (token, expiresAt) => {
  blacklist.set(token, expiresAt);
  // Auto-clean expired tokens from memory every hour
  setTimeout(() => blacklist.delete(token), expiresAt - Date.now());
};

export const isTokenBlacklisted = (token) => blacklist.has(token);

// Clean up expired tokens periodically
setInterval(() => {
  const now = Date.now();
  for (const [token, exp] of blacklist.entries()) {
    if (now > exp) blacklist.delete(token);
  }
}, 60 * 60 * 1000); // every hour
