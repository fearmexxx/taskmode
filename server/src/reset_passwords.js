const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../dev.sqlite'));

async function resetPasswords() {
  const newPassword = '123456';
  const hash = await bcrypt.hash(newPassword, 10);

  console.log(`Setting all passwords to: ${newPassword}`);
  console.log(`Generated hash: ${hash}`);

  const info = db.prepare('UPDATE users SET password_hash = ?').run(hash);
  console.log(`Updated ${info.changes} users.`);
  
  process.exit(0);
}

resetPasswords().catch(err => {
  console.error(err);
  process.exit(1);
});
