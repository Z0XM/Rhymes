#!/usr/bin/env node

const bcrypt = require('bcrypt');

const password = process.argv[2];

if (!password) {
  console.error('Usage: node generate-hash.js <password>');
  console.error('Example: node generate-hash.js mySecurePassword123');
  process.exit(1);
}

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    process.exit(1);
  }
  
  console.log('\n✅ Password hash generated successfully!\n');
  console.log('Add this to your .env.local file:');
  console.log(`ADMIN_PASSWORD_HASH="${hash}"\n`);
});

