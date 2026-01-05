import dotenv from 'dotenv';

dotenv.config();

export default {
  NODE_ENV: process.env.NODE_ENV || 'production',
  PORT: process.env.PORT || 5000,
  HOST: process.env.HOST || '0.0.0.0', // Listen on all interfaces
  // Use a MongoDB Atlas connection string in production via environment variable
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gzl_auth?retryWrites=true&w=majority',
  // IMPORTANT: Replace these secrets with strong, random 32+ character strings in production environment
  JWT_SECRET: process.env.JWT_SECRET || 'REPLACE_WITH_SECURE_RANDOM_SECRET',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'REPLACE_WITH_SECURE_RANDOM_REFRESH_SECRET',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '8h',
  // In production, set this to your exact API domain (no wildcards)
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://api.yourdomain.com',
  // Default to info in production
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};
