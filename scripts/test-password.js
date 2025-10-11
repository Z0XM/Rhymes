#!/usr/bin/env node

const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

// Try to load .env
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const lines = envContent.split('\n');
  lines.forEach(line => {
    const match = line.match(/^ADMIN_PASSWORD_HASH=["']?(.+?)["']?$/);
    if (match) {
      process.env.ADMIN_PASSWORD_HASH = match[1];
    }
  });
}

const password = process.argv[2];
const hash = process.env.ADMIN_PASSWORD_HASH;

if (!password) {
  console.error('Usage: node test-password.js <password>');
  console.error('Example: node test-password.js 1z203o4m');
  process.exit(1);
}

if (!hash) {
  console.error('ERROR: ADMIN_PASSWORD_HASH not found in .env');
  console.error('Please make sure .env exists and contains ADMIN_PASSWORD_HASH');
  process.exit(1);
}

console.log('Testing password authentication...\n');
console.log('Password:', password);
console.log('Hash:', hash);
console.log('Hash format valid:', hash.startsWith('$2b$') || hash.startsWith('$2a$'));
console.log('');

bcrypt.compare(password, hash, (err, result) => {
  if (err) {
    console.error('❌ Error comparing password:', err);
    process.exit(1);
  }
  
  if (result) {
    console.log('✅ Password is CORRECT! Authentication would succeed.');
  } else {
    console.log('❌ Password is INCORRECT! Authentication would fail.');
    console.log('\nTroubleshooting:');
    console.log('1. Make sure you are using the same password that was used to generate the hash');
    console.log('2. Regenerate the hash: node scripts/generate-hash.js your_password');
    console.log('3. Update ADMIN_PASSWORD_HASH in .env with the new hash');
  }
});

