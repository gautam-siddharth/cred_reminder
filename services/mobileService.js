const { getDb } = require('../config/db');

function fmt(row) {
  return {
    id:       String(row.id),
    name:     row.name,
    number:   row.number,
    operator: row.operator || '',
    last:     row.last_recharge  ? row.last_recharge.toISOString().split('T')[0]  : null,
    next:     row.next_recharge  ? row.next_recharge.toISOString().split('T')[0]  : null,
    amount:   row.amount,
    remind:   row.remind,
    notes:    row.notes || '',
    color:    row.color,
  };
}

async function getAll(userId) {
  const [rows] = await getDb().execute(
    'SELECT * FROM mobiles WHERE user_id = ? ORDER BY next_recharge ASC',
    [userId]
  );
  return rows.map(fmt);
}

async function create(userId, { name, number, operator, last, next, amount, remind, notes, color }) {
  const [result] = await getDb().execute(
    'INSERT INTO mobiles (user_id, name, number, operator, last_recharge, next_recharge, amount, remind, notes, color) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [userId, name, number, operator || '', last || null, next, amount || 0, remind || 3, notes || '', color || '#10b981']
  );
  const [rows] = await getDb().execute('SELECT * FROM mobiles WHERE id = ?', [result.insertId]);
  return fmt(rows[0]);
}

async function update(id, userId, { name, number, operator, last, next, amount, remind, notes, color }) {
  const [result] = await getDb().execute(
    'UPDATE mobiles SET name=?, number=?, operator=?, last_recharge=?, next_recharge=?, amount=?, remind=?, notes=?, color=? WHERE id=? AND user_id=?',
    [name, number, operator || '', last || null, next, amount || 0, remind || 3, notes || '', color || '#10b981', id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Mobile not found.' };
  const [rows] = await getDb().execute('SELECT * FROM mobiles WHERE id = ?', [id]);
  return fmt(rows[0]);
}

async function remove(id, userId) {
  const [result] = await getDb().execute(
    'DELETE FROM mobiles WHERE id=? AND user_id=?',
    [id, userId]
  );
  if (!result.affectedRows) throw { status: 404, message: 'Mobile not found.' };
}

module.exports = { getAll, create, update, remove };
