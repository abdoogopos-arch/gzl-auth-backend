import dotenv from 'dotenv';

dotenv.config();

// Validate critical environment variables at startup
const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
const missingVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.error('\n❌ CRITICAL: Missing required environment variables:');
  missingVars.forEach(v => console.error(`   - ${v}`));
  console.error('\n⚠️  HOW TO FIX:');
  console.error('   1. Go to Render Dashboard → gzl-auth-backend');
  console.error('   2. Click "Settings" → "Environment"');
  console.error('   3. Add these variables with their values:');
  console.error('      - MONGODB_URI: Connection string from MongoDB Atlas');
  console.error('      - JWT_SECRET: Random string (32+ characters)');
  console.error('      - JWT_REFRESH_SECRET: Random string (32+ characters)');
  console.error('\n   Example (NEVER commit actual secrets):\n');
  console.error('      MONGODB_URI = mongodb+srv://user:pass@cluster.mongodb.net/dbname');
  console.error('      JWT_SECRET = aB3cD9eF2gH4iJ5kL6mN7oP8qR9sT0u');
  console.error('      JWT_REFRESH_SECRET = zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9f\n');
  
  // Throw error to prevent server from starting with invalid config
  throw new Error('Cannot start server: missing required environment variables. See output above.');
}

export default {
  NODE_ENV: process.env.NODE_ENV || 'production',
  PORT: process.env.PORT || 5000,
  HOST: process.env.HOST || '0.0.0.0',
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_EXPIRY: process.env.JWT_EXPIRY || '8h',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://api.yourdomain.com',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};
