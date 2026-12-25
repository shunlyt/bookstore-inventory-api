USE book_api;

ALTER TABLE books ADD COLUMN attributes JSON;

UPDATE books SET attributes = JSON_OBJECT('format', 'hardcover', 'pages', 1376) WHERE id = 1;
UPDATE books SET attributes = JSON_OBJECT('format', 'paperback', 'pages', 338)  WHERE id = 2;
UPDATE books SET attributes = JSON_OBJECT('format', 'ebook',     'pages', 600)  WHERE id = 3;
UPDATE books SET attributes = JSON_OBJECT('format', 'hardcover', 'pages', 464)  WHERE id = 4;
UPDATE books SET attributes = JSON_OBJECT('format', 'paperback', 'pages', 472)  WHERE id = 5;
UPDATE books SET attributes = JSON_OBJECT('format', 'ebook',     'pages', 616)  WHERE id = 6;

SELECT id, title, attributes FROM books;
SELECT title, attributes->>'$.format' AS format FROM books;
SELECT id, title, author, price,
       attributes->>'$.format' AS format,
       CAST(attributes->>'$.pages' AS UNSIGNED) AS pages
FROM books
WHERE attributes->>'$.format' = 'ebook';