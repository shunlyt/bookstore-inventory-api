# Bookstore API

A full-stack bookstore inventory and ordering REST API built with **Node.js**, **Express.js**, and **MySQL** (`mysql2`). It moves core inventory logic into the database using a stored procedure (`place_order`), a stored function (`order_count`), and triggers that automatically deduct stock on purchase, block overselling (`SQLSTATE '45000'` → `409`), and restore stock when an order is cancelled. It also supports JSON metadata filtering (`attributes`) and includes a lightweight web console to inspect live stock changes and API responses.

<img width="1198" height="544" alt="ui-orders-logs" src="https://github.com/user-attachments/assets/54a746f6-9035-4953-be06-0a079c0bc860" />
<img width="1283" height="512" alt="ui-books" src="https://github.com/user-attachments/assets/2c1d310f-733b-4a8f-ad3f-0f542d2360f0" />

## Tech Stack
- **Backend:** Node.js, Express.js, `mysql2` (connection pooling), `dotenv`
- **Database:** MySQL (foreign keys, `JSON` column, stored procedure, stored function, `AFTER INSERT` / `AFTER DELETE` triggers)
- **Frontend:** HTML, CSS, and JavaScript (`public/index.html`)

## Setup & Run
1. Run the SQL scripts in **MySQL Workbench** in order:
   - `sql/01_schema.sql`
   - `sql/02_routines_and_triggers.sql`
   - `sql/03_json_attributes.sql`
2. Copy `.env.example` to `.env` and fill in your local MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME=book_api`, `PORT=3000`). Do not commit `.env`.
3. Install dependencies and start the server:
   ```bash
   npm install
   npm run dev
4. Open http://localhost:3000.

## Endpoints
- `GET /books` — List all books with stock, format, and pages.
- `GET /books` (`?format=ebook`) — Filter books by JSON format (hardcover, paperback, ebook).
- `GET /customers` — List customers with order_count(id).
- `GET /customers/:id/orders` — List orders for a customer.
- `POST /customers/:id/orders` — Place an order via CALL place_order(?, ?, ?) 
(201 on success, 409 if insufficient stock, 400 on invalid input).
- `DELETE /customers/:id/orders/:orderId` — Cancel an order and restore stock via trigger (200 on success, 404 if not found).
