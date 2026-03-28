const JWT_SECRET = process.env.JWT_SECRET || 'messmitra_jwt_secret_key_2024';
if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET not set via environment variable. Using default (not suitable for production).');
}
module.exports = { JWT_SECRET };
