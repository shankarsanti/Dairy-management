/**
 * Setup Verification Script
 * 
 * This script verifies that all components of Task 1.2 are properly configured.
 * Run with: node verify-setup.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Backend Setup for Task 1.2...\n');

let allChecksPassed = true;

// Check 1: Verify required folders exist
console.log('📁 Checking folder structure...');
const requiredFolders = [
  'config',
  'middleware', 
  'routes',
  'controllers',
  'services',
  'models',
  'utils',
  'jobs',
  'integrations',
  'tests',
  'logs'
];

requiredFolders.forEach(folder => {
  const exists = fs.existsSync(path.join(__dirname, folder));
  console.log(`   ${exists ? '✅' : '❌'} ${folder}/`);
  if (!exists) allChecksPassed = false;
});

// Check 2: Verify required files exist
console.log('\n📄 Checking required files...');
const requiredFiles = [
  'package.json',
  'server.js',
  '.env.example',
  '.gitignore',
  'README.md',
  'config/database.js',
  'config/logger.js'
];

requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  console.log(`   ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allChecksPassed = false;
});

// Check 3: Verify required dependencies
console.log('\n📦 Checking dependencies...');
const packageJson = require('./package.json');
const requiredDeps = [
  'express',
  'mysql2',
  'bcryptjs',
  'jsonwebtoken',
  'dotenv',
  'cors',
  'helmet',
  'express-rate-limit',
  'multer',
  'nodemailer',
  'node-cron',
  'winston'
];

requiredDeps.forEach(dep => {
  const exists = packageJson.dependencies && packageJson.dependencies[dep];
  console.log(`   ${exists ? '✅' : '❌'} ${dep}${exists ? ` (${packageJson.dependencies[dep]})` : ''}`);
  if (!exists) allChecksPassed = false;
});

// Check 4: Verify logger configuration
console.log('\n📝 Checking Winston logger...');
try {
  const logger = require('./config/logger');
  console.log('   ✅ Logger module loads successfully');
  console.log(`   ✅ Logger has ${Object.keys(logger).length} methods/properties`);
  
  // Test logging (without actually outputting)
  if (typeof logger.info === 'function') {
    console.log('   ✅ Logger.info() method exists');
  } else {
    console.log('   ❌ Logger.info() method missing');
    allChecksPassed = false;
  }
} catch (error) {
  console.log(`   ❌ Logger module error: ${error.message}`);
  allChecksPassed = false;
}

// Check 5: Verify server.js structure
console.log('\n🚀 Checking server.js...');
try {
  const serverContent = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  
  const checks = [
    { name: 'Express imported', pattern: /require\(['"]express['"]\)/ },
    { name: 'Logger imported', pattern: /require\(['"]\.\/config\/logger['"]\)/ },
    { name: 'Helmet middleware', pattern: /helmet\(\)/ },
    { name: 'CORS configured', pattern: /cors\(/ },
    { name: 'Rate limiting', pattern: /apiLimiter/ },
    { name: 'Health endpoint', pattern: /\/health/ },
    { name: 'Error handler', pattern: /app\.use\(\(err/ },
    { name: 'Graceful shutdown', pattern: /SIGTERM|SIGINT/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(serverContent);
    console.log(`   ${found ? '✅' : '❌'} ${check.name}`);
    if (!found) allChecksPassed = false;
  });
} catch (error) {
  console.log(`   ❌ Error reading server.js: ${error.message}`);
  allChecksPassed = false;
}

// Check 6: Verify .env.example
console.log('\n🔧 Checking environment template...');
try {
  const envContent = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
  
  const requiredVars = [
    'PORT',
    'NODE_ENV',
    'LOG_LEVEL',
    'DB_HOST',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME',
    'JWT_SECRET',
    'FRONTEND_URL'
  ];
  
  requiredVars.forEach(varName => {
    const found = envContent.includes(varName);
    console.log(`   ${found ? '✅' : '❌'} ${varName}`);
    if (!found) allChecksPassed = false;
  });
} catch (error) {
  console.log(`   ❌ Error reading .env.example: ${error.message}`);
  allChecksPassed = false;
}

// Final summary
console.log('\n' + '='.repeat(50));
if (allChecksPassed) {
  console.log('✅ All checks passed! Task 1.2 setup is complete.');
} else {
  console.log('❌ Some checks failed. Please review the output above.');
}
console.log('='.repeat(50) + '\n');

process.exit(allChecksPassed ? 0 : 1);
