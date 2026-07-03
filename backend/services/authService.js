const bcrypt = require('bcryptjs');
const { getDb } = require('../config/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function signup(email, password) {
  if (!email || !password) throw { status: 400, message: 'Email and password are required.' };
  if (!EMAIL_RE.test(email))  throw { status: 400, message: 'Enter a valid email address.' };
  if (password.length < 6)    throw { status: 400, message: 'Password must be at least 6 characters.' };

  const hash = await bcrypt.hash(password, 10);
  try {
    await getDb().execute(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email.toLowerCase().trim(), hash]
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw { status: 409, message: 'This email is already registered.' };
    throw err;
  }
}

async function login(email, password) {
  if (!email || !password) throw { status: 400, message: 'Email and password are required.' };

  const [rows] = await getDb().execute(
    'SELECT id, email, password_hash FROM users WHERE email = ?',
    [email.toLowerCase().trim()]
  );

  if (!rows.length) throw { status: 401, message: 'Invalid email or password.' };

  const valid = await bcrypt.compare(password, rows[0].password_hash);
  if (!valid)       throw { status: 401, message: 'Invalid email or password.' };

  return { id: rows[0].id, email: rows[0].email };
}

async function resetPassword(email, newPassword) {
  if (!email || !newPassword) throw { status: 400, message: 'Email and new password are required.' };
  if (newPassword.length < 6)  throw { status: 400, message: 'Password must be at least 6 characters.' };

  const [rows] = await getDb().execute(
    'SELECT id FROM users WHERE email = ?',
    [email.toLowerCase().trim()]
  );
  if (!rows.length) throw { status: 404, message: 'No account found with that email.' };

  const hash = await bcrypt.hash(newPassword, 10);
  await getDb().execute(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [hash, rows[0].id]
  );
}

module.exports = { signup, login, resetPassword };
