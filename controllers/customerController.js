const pool = require('../db');

exports.getCustomers = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, order_count(id) AS orders FROM customers ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};