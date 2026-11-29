from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import sqlite3
from datetime import datetime

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "banking.db"

app = Flask(__name__, static_folder="static")


def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS accounts (
                account_number INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                balance REAL NOT NULL DEFAULT 0 CHECK(balance >= 0),
                created_at TEXT NOT NULL
            )
        """)
        db.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_number INTEGER NOT NULL,
                transaction_type TEXT NOT NULL CHECK(transaction_type IN ('Deposit', 'Withdrawal')),
                amount REAL NOT NULL CHECK(amount > 0),
                created_at TEXT NOT NULL,
                FOREIGN KEY(account_number) REFERENCES accounts(account_number)
            )
        """)
        db.commit()


def error(message, status=400):
    return jsonify({"error": message}), status


@app.route("/")
def home():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/accounts", methods=["GET", "POST"])
def accounts_api():
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        name = str(data.get("name", "")).strip()
        if not name or len(name) > 60:
            return error("Enter a customer name (1–60 characters).")
        now = datetime.now().isoformat(timespec="seconds")
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO accounts (customer_name, balance, created_at) VALUES (?, 0, ?)",
                (name, now)
            )
            number = cursor.lastrowid
            db.commit()
        return jsonify({
            "message": "Account created successfully.",
            "account": {"account_number": number, "name": name, "balance": 0}
        }), 201

    with get_db() as db:
        rows = db.execute(
            "SELECT account_number, customer_name, balance, created_at FROM accounts ORDER BY account_number DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.route("/api/transactions", methods=["GET", "POST"])
def transactions_api():
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        try:
            account_number = int(data.get("account_number"))
            amount = round(float(data.get("amount")), 2)
        except (TypeError, ValueError):
            return error("Enter a valid account number and amount.")

        transaction_type = str(data.get("type", "")).title()
        if transaction_type not in ("Deposit", "Withdrawal"):
            return error("Transaction type must be Deposit or Withdrawal.")
        if amount <= 0:
            return error("Amount must be greater than zero.")

        now = datetime.now().isoformat(timespec="seconds")
        with get_db() as db:
            account = db.execute(
                "SELECT account_number, balance FROM accounts WHERE account_number = ?",
                (account_number,)
            ).fetchone()
            if account is None:
                return error("Account not found.", 404)

            new_balance = account["balance"] + amount if transaction_type == "Deposit" else account["balance"] - amount
            if new_balance < 0:
                return error("Insufficient balance.")
            db.execute("UPDATE accounts SET balance = ? WHERE account_number = ?", (round(new_balance, 2), account_number))
            db.execute(
                "INSERT INTO transactions (account_number, transaction_type, amount, created_at) VALUES (?, ?, ?, ?)",
                (account_number, transaction_type, amount, now)
            )
            db.commit()

        return jsonify({"message": f"{transaction_type} successful.", "new_balance": round(new_balance, 2)}), 201

    with get_db() as db:
        rows = db.execute("""
            SELECT t.transaction_id, t.account_number, a.customer_name AS customer,
                   t.transaction_type AS type, t.amount, t.created_at AS date
            FROM transactions t
            JOIN accounts a ON a.account_number = t.account_number
            ORDER BY t.transaction_id DESC
        """).fetchall()
    return jsonify([dict(row) for row in rows])


@app.route("/api/summary")
def summary_api():
    with get_db() as db:
        account_count = db.execute("SELECT COUNT(*) FROM accounts").fetchone()[0]
        transaction_count = db.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
        deposits = db.execute("SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE transaction_type='Deposit'").fetchone()[0]
        withdrawals = db.execute("SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE transaction_type='Withdrawal'").fetchone()[0]
        balance = db.execute("SELECT COALESCE(SUM(balance), 0) FROM accounts").fetchone()[0]
    return jsonify({
        "account_count": account_count,
        "transaction_count": transaction_count,
        "deposits": round(deposits, 2),
        "withdrawals": round(withdrawals, 2),
        "combined_balance": round(balance, 2)
    })


if __name__ == "__main__":
    init_db()
    print("Banking Management System is running at http://127.0.0.1:5000")
    app.run(debug=True)
