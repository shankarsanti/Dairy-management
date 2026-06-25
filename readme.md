# 🥛 Dairy Management System

A comprehensive full-stack dairy management platform designed for managing dairy operations, farmer transactions, payments, and analytics. Built with modern technologies for scalability and performance.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green)
![React](https://img.shields.io/badge/react-19.2.6-blue)
![License](https://img.shields.io/badge/license-ISC-yellow)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Security Features](#security-features)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Features
- 👥 **User Management** - Role-based access control (Admin, Manager, Staff)
- 🧑‍🌾 **Farmer Management** - Track farmer profiles and milk collection
- 💰 **Payment Processing** - Manage payments and invoices
- 📊 **Analytics Dashboard** - Real-time insights and reports
- 📱 **Responsive Design** - Mobile-first UI with bottom navigation
- 🔍 **Global Search** - Quick search across all entities
- 🔔 **Notifications** - Real-time alerts and updates

### Security Features
- 🔐 JWT Authentication with refresh tokens
- 🛡️ Password hashing with bcrypt (cost factor 12)
- 🔒 Two-Factor Authentication (TOTP & SMS)
- 🚫 Rate limiting and brute force protection
- 🔑 Account lockout after failed attempts
- 📝 Audit logging for sensitive operations
- 🔧 Helmet.js security headers
- 🌐 CORS with whitelist configuration

### Technical Features
- ⚡ Fast build with Vite
- 🎨 Modern UI with Tailwind CSS 4
- 🔄 State management with Zustand
- 📈 Data visualization with Recharts
- 🎭 Smooth animations with Framer Motion
- 📅 Date handling with date-fns
- 🎯 Form validation with React Hook Form
- 🍞 Toast notifications with React Hot Toast

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19.2.6
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4 with custom design system
- **State Management**: Zustand 5
- **Routing**: React Router DOM 7
- **Forms**: React Hook Form 7
- **Charts**: Recharts 3
- **Animations**: Framer Motion 12
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express 5
- **Database**: MySQL 8+ with connection pooling
- **Authentication**: JWT with refresh tokens
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Email**: Nodemailer
- **2FA**: Speakeasy + QR Code
- **Logging**: Winston with rotating file logs
- **Scheduling**: Node-cron
- **Testing**: Jest + Supertest

## 📁 Project Structure

```
dairy-management/
├── backend/                 # Node.js + Express API
│   ├── config/             # Database, logger configuration
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth, RBAC, rate limiting
│   ├── models/             # Database models
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic layer
│   ├── utils/              # Helper functions
│   ├── jobs/               # Scheduled tasks (cron)
│   ├── integrations/       # Third-party services (SMS, WhatsApp)
│   ├── tests/              # Test suites
│   ├── logs/               # Application logs
│   └── server.js           # Entry point
│
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── layout/    # Header, Sidebar, BottomNav
│   │   │   ├── ui/        # Buttons, Cards, Tables, Modals
│   │   │   └── charts/    # Chart components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # Zustand stores
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Helper functions
│   │   └── assets/        # Images and static files
│   ├── public/            # Public assets
│   └── index.html         # HTML entry point
│
└── readme.md              # This file
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** or **yarn** (comes with Node.js)
- **MySQL** 8+ ([Download](https://dev.mysql.com/downloads/mysql/))
- **Git** ([Download](https://git-scm.com/downloads))

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/shankarsanti/Dairy-management.git
cd Dairy-management
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
nano .env  # or use your preferred editor

# Initialize database
npm run db:init
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file (optional)
cp .env.example .env
```

## ⚙️ Configuration

### Backend Environment Variables

Edit `backend/.env` with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=dairy_management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
ENABLE_FILE_LOGGING=false

# Email Configuration (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# SMS Configuration (for 2FA)
SMS_GATEWAY_URL=https://api.smsgateway.com/send
SMS_API_KEY=your-sms-api-key

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment Variables (Optional)

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Dairy Management System
```

## 🏃 Running the Application

### Development Mode

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
Server runs at: `http://localhost:5000`

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
Application runs at: `http://localhost:3000`

### Production Mode

#### Backend
```bash
cd backend
npm start
```

#### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | User login | No |
| POST | `/auth/logout` | User logout | Yes |
| POST | `/auth/forgot-password` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password with token | No |
| POST | `/auth/2fa/enable` | Enable 2FA | Yes |
| POST | `/auth/2fa/verify` | Verify 2FA code | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server and database health status |

### Example Request

```javascript
// Login
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
})
```

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with access and refresh tokens
- Role-Based Access Control (RBAC) - Admin, Manager, Staff
- Two-Factor Authentication (2FA) with TOTP and SMS
- Password hashing using bcrypt with cost factor 12

### Protection Mechanisms
- Rate limiting to prevent brute force attacks
- Account lockout after multiple failed login attempts
- Helmet.js for secure HTTP headers
- CORS with whitelist configuration
- SQL injection prevention with parameterized queries
- XSS protection with input sanitization

### Audit & Monitoring
- Winston logger with file rotation
- Audit trail for sensitive operations
- Slow query detection (>1s)
- Error tracking and reporting

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Database Utilities

```bash
# Check database status
npm run db:status

# Initialize database schema
npm run db:init

# Reset database (drop + init)
npm run db:reset

# Drop all tables (use with caution!)
npm run db:drop
```

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure production database credentials
- [ ] Set strong `JWT_SECRET` (minimum 32 characters)
- [ ] Enable file logging
- [ ] Configure proper CORS origins
- [ ] Set up SSL/TLS certificate
- [ ] Use process manager (PM2 or systemd)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up database backups
- [ ] Enable monitoring and alerting

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start server.js --name dairy-backend

# Start frontend (after building)
cd frontend
npm run build
pm2 serve dist 3000 --name dairy-frontend

# Save PM2 configuration
pm2 save
pm2 startup
```

### Docker Deployment (Optional)

```dockerfile
# Example Dockerfile for backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 Available Scripts

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests with coverage
- `npm run test:watch` - Run tests in watch mode
- `npm run db:init` - Initialize database schema
- `npm run db:status` - Check database status
- `npm run db:drop` - Drop all tables
- `npm run db:reset` - Reset database

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check MySQL is running
mysql.server status  # macOS
sudo systemctl status mysql  # Linux

# Test database connection
mysql -u root -p
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Module Not Found
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Coding Standards
- Follow ESLint configuration
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## 📄 License

Copyright © 2026 Dairy Management Platform. All rights reserved.

## 👥 Authors

- **Shankar Santi** - [GitHub](https://github.com/shankarsanti)

## 🙏 Acknowledgments

- React team for the amazing framework
- Vite team for the blazing fast build tool
- All open-source contributors

## 📞 Support

For support, email shankar@example.com or open an issue on GitHub.

## 🔗 Links

- [GitHub Repository](https://github.com/shankarsanti/Dairy-management)
- [Issue Tracker](https://github.com/shankarsanti/Dairy-management/issues)
- [Changelog](https://github.com/shankarsanti/Dairy-management/releases)

---

Made with ❤️ by Shankar Santi
