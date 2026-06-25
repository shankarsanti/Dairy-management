# Dairy Management Platform - Backend API

Node.js + Express backend for the Dairy Management Platform with MySQL database.

## Project Structure

```
backend/
├── config/          # Configuration files (database, logger)
├── controllers/     # Request handlers
├── middleware/      # Express middleware (auth, rate limiting, RBAC)
├── routes/          # API route definitions
├── services/        # Business logic layer
├── models/          # Database models
├── utils/           # Utility functions
├── jobs/            # Scheduled tasks (cron jobs)
├── integrations/    # Third-party integrations (SMS, WhatsApp, etc.)
├── tests/           # Test files
├── logs/            # Application logs (created automatically)
└── server.js        # Application entry point
```

## Prerequisites

- Node.js 18+ 
- MySQL 8+
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Initialize database:
```bash
npm run db:init
```

## Environment Variables

See `.env.example` for all available configuration options:

- **Server Configuration**: PORT, NODE_ENV
- **Logging**: LOG_LEVEL, ENABLE_FILE_LOGGING
- **Database**: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
- **JWT**: JWT_SECRET, JWT_EXPIRY, REFRESH_TOKEN_EXPIRY
- **CORS**: FRONTEND_URL
- **Email**: SMTP configuration for password reset
- **SMS**: SMS gateway for 2FA
- **Rate Limiting**: Request limits configuration

## Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests with coverage
- `npm run test:watch` - Run tests in watch mode
- `npm run db:init` - Initialize database schema
- `npm run db:status` - Check database status
- `npm run db:drop` - Drop all tables (use with caution)
- `npm run db:reset` - Reset database (drop + init)

## Dependencies

### Core Dependencies
- **express** - Web framework
- **mysql2** - MySQL database driver with promise support
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting middleware
- **multer** - File upload handling
- **nodemailer** - Email sending
- **node-cron** - Scheduled task execution
- **winston** - Application logging
- **speakeasy** - TOTP-based 2FA
- **qrcode** - QR code generation for 2FA

### Dev Dependencies
- **jest** - Testing framework
- **supertest** - HTTP assertion library
- **nodemon** - Development auto-reload

## Logging

The application uses Winston for structured logging with multiple levels:
- `error` - Error messages
- `warn` - Warning messages
- `info` - Informational messages
- `http` - HTTP request logs
- `debug` - Debug messages

### Log Configuration
- **Development**: Logs to console with colors
- **Production**: Logs to both console and files (`logs/` directory)
  - `error.log` - Error level logs only
  - `combined.log` - All logs
  - `http.log` - HTTP request logs

Configure logging via environment variables:
- `LOG_LEVEL` - Set minimum log level (default: debug in dev, info in prod)
- `ENABLE_FILE_LOGGING` - Enable file logging in development (default: false)

## API Endpoints

### Health Check
- `GET /health` - Server and database health status

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/2fa/enable` - Enable 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA code

## Security Features

- **Helmet** - Sets secure HTTP headers
- **CORS** - Configured with whitelist
- **Rate Limiting** - Prevents brute force attacks
- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with cost factor 12
- **2FA Support** - TOTP and SMS-based authentication
- **Account Lockout** - Protects against brute force
- **Audit Logging** - Tracks sensitive operations

## Database

The application uses MySQL 8+ with connection pooling for optimal performance.

### Connection Pool Configuration
- **Connection Limit**: 10 connections
- **Queue Limit**: Unlimited
- **Retry Logic**: 3 attempts with 5-second delays
- **Keep-Alive**: Enabled

### Database Utilities
- Connection health check with auto-reconnect
- Query logging in development mode
- Slow query detection (>1s)
- Transaction support with automatic rollback

## Development

### Running in Development Mode
```bash
npm run dev
```

This starts the server with nodemon for automatic reloading on file changes.

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Production Deployment

1. Set `NODE_ENV=production` in environment
2. Configure production database credentials
3. Set strong `JWT_SECRET`
4. Enable file logging if needed
5. Configure proper CORS origins
6. Set up SSL/TLS certificate
7. Use process manager (PM2, systemd) for production

## Error Handling

The application includes centralized error handling:
- Development: Full error stack traces
- Production: Generic error messages (security)
- All errors logged with Winston

## License

Copyright © 2026 Dairy Management Platform
