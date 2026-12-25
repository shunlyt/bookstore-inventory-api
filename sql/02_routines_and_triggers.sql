USE book_api;

DELIMITER //

DROP PROCEDURE IF EXISTS place_order //
CREATE PROCEDURE place_order(
  IN p_customer INT,
  IN p_book INT,
  IN p_qty INT
)
BEGIN
  INSERT INTO orders (customer_id, book_id, quantity)
  VALUES (p_customer, p_book, p_qty);
END //

DROP FUNCTION IF EXISTS order_count //
CREATE FUNCTION order_count(p_customer INT)
RETURNS INT
READS SQL DATA
BEGIN
  DECLARE total_orders INT;
  SELECT COUNT(*) INTO total_orders
  FROM orders
  WHERE customer_id = p_customer;
  RETURN total_orders;
END //

DROP TRIGGER IF EXISTS after_order_insert //
CREATE TRIGGER after_order_insert
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
  UPDATE books
  SET stock = stock - NEW.quantity
  WHERE id = NEW.book_id AND stock >= NEW.quantity;

  IF ROW_COUNT() = 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'not enough stock';
  END IF;
END //

DROP TRIGGER IF EXISTS after_order_delete //
CREATE TRIGGER after_order_delete
AFTER DELETE ON orders
FOR EACH ROW
BEGIN
  UPDATE books
  SET stock = stock + OLD.quantity
  WHERE id = OLD.book_id;
END //

DELIMITER ;

-- Smoke tests (run line-by-line in Workbench so error 1644 doesn't stop the rest)
CALL place_order(4, 2, 1);
SELECT id, name, email, order_count(id) AS orders FROM customers ORDER BY id;

SELECT id, title, stock FROM books WHERE id = 3;
CALL place_order(1, 3, 2);
SELECT id, title, stock FROM books WHERE id = 3;

-- Expected Error 1644 (book 5 only has stock = 1)
CALL place_order(1, 5, 3);

-- Restore stock by deleting only the newly created order for book 3
SELECT * FROM orders WHERE book_id = 3 ORDER BY id DESC;
DELETE FROM orders WHERE id = LAST_INSERT_ID();
SELECT id, title, stock FROM books WHERE id = 3;
SHOW TRIGGERS;