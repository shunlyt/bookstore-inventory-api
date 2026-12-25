const pool = require('../db');

exports.getCustomerOrders = async (req, res) => {
  const customerId = Number(req.params.id);
  if (!Number.isInteger(customerId) || customerId <= 0) {
    return res.status(400).json({ error: 'Invalid customer ID' });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT o.id AS order_id, o.customer_id, o.book_id, b.title, o.quantity
       FROM orders o
       JOIN books b ON b.id = o.book_id
       WHERE o.customer_id = ?
       ORDER BY o.id DESC`,
      [customerId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.placeOrder = async (req, res) => {
  const customerId = Number(req.params.id);
  const { book_id, quantity } = req.body;
  const bookId = Number(book_id);
  const qty = Number(quantity);

  if (
    !Number.isInteger(customerId) || customerId <= 0 ||
    !Number.isInteger(bookId) || bookId <= 0 ||
    !Number.isInteger(qty) || qty <= 0
  ) {
    return res.status(400).json({ error: 'Invalid customer, book_id, or quantity' });
  }

  try {
    await pool.execute('CALL place_order(?, ?, ?)', [customerId, bookId, qty]);
    res.status(201).json({ message: 'Order placed' });
  } catch (err) {
    if (err.sqlState === '45000') {
      return res.status(409).json({ error: err.sqlMessage || 'not enough stock' });
    }
    if (err.errno === 1452) {
      return res.status(404).json({ error: 'Customer or book not found' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.cancelOrder = async (req, res) => {
  const customerId = Number(req.params.id);
  const orderId = Number(req.params.orderId);

  if (
    !Number.isInteger(customerId) || customerId <= 0 ||
    !Number.isInteger(orderId) || orderId <= 0
  ) {
    return res.status(400).json({ error: 'Invalid customer or order ID' });
  }

  try {
    const [result] = await pool.execute(
      'DELETE FROM orders WHERE id = ? AND customer_id = ?',
      [orderId, customerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ message: 'Order cancelled and stock restored' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};