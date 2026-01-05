import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import 'express-async-errors';
import config from './config/index.js';
import { connectDB } from './db/mongoose.js';
import authRoutes from './routes/authRoutes.js';
import employeesRoutes from './routes/employeesRoutes.js';
import { errorHandler } from './middleware/auth.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN }));

// Logging
app.use(morgan('combined'));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Health check endpoint - ALWAYS available, no dependencies
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'gzl-auth-backend'
  });
});

// Async startup wrapper to properly handle database connection
(async () => {
  try {
    // Database connection - MUST complete before routing
    console.log('🔄 Initializing database connection...');
    console.log(`   MONGODB_URI: ${config.MONGODB_URI ? '✅ Set' : '❌ Missing - Server will crash'}`);
    await connectDB(); // ✅ AWAIT the connection before proceeding

    // Routes - mounted AFTER database is ready
    console.log('🛣️  Mounting routes...');
    app.use('/api/auth', authRoutes);
    app.use('/api/employees', employeesRoutes);
    console.log('✅ Routes mounted: /api/auth, /api/employees');
    console.log('✅ Health endpoint available at /health');

    // Error handling
    app.use((req, res) => {
      res.status(404).json({
        success: false,
        error: 'Route non trouvée',
      });
    });

    app.use(errorHandler);

    // Start server - ONLY after everything is ready
    const PORT = config.PORT;
    const HOST = '0.0.0.0'; // Listen on ALL network interfaces

    app.listen(PORT, HOST, () => {
      console.log(`\n🚀 GZL Auth Backend Server running`);
      console.log(`   URL (production): https://api.yourdomain.com`);
      console.log(`📝 Environment: ${config.NODE_ENV}`);
      console.log(`🔐 JWT Expiry: ${config.JWT_EXPIRY}`);
      console.log('\n✅ Server ready to handle authentication requests\n');
    });
  } catch (error) {
    console.error('❌ Fatal error during server startup:', error.message);
    console.error('   This likely means:');
    console.error('   1. MONGODB_URI is not set in environment variables');
    console.error('   2. MONGODB_URI connection string is invalid');
    console.error('   3. MongoDB Atlas firewall is blocking Render IP');
    console.error('   4. Network connectivity issue');
    process.exit(1);
  }
})();

export default app;
