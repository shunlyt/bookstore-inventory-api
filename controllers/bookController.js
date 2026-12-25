const pool = require('../db');

exports.getBooks = async (req, res) => {
  try {
    const { format } = req.query;
    let sql = `
      SELECT id, title, author, price, stock,
             attributes->>'$.format' AS format,
             CAST(attributes->>'$.pages' AS UNSIGNED) AS pages
      FROM books
    `;
    const params = [];

    if (format) {
      sql += ` WHERE attributes->>'$.format' = ?`;
      params.push(format);
    }

    sql += ' ORDER BY id';

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};