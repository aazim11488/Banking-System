# 🏦 Banking Management System

A web-based Banking Management System developed using **Python, Flask, SQLite, HTML, CSS, and JavaScript**. This project allows users to create bank accounts, deposit money, withdraw money, view transaction history, and monitor account balances.

## 🚀 Features

- Create new customer bank accounts
- Automatically generate account numbers
- Deposit money into accounts
- Withdraw money from accounts
- Prevent withdrawals when the balance is insufficient
- View account details and balances
- View transaction history
- Display banking summary and statistics
- Store account and transaction records using SQLite

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| SQLite | Database management |
| HTML | Webpage structure |
| CSS | Website styling |
| JavaScript | Frontend functionality |

## 📂 Project Structure

```text
Banking-Management-System/
│
├── app.py
├── requirements.txt
├── README.md
├── Project_Report.txt
├── .gitignore
│
└── static/
    ├── index.html
    ├── style.css
    └── script.js
```

The `banking.db` database file is generated automatically when the application runs for the first time.

## ⚙️ Installation and Setup

Follow these steps to run the project on your local computer.

### 1. Clone the Repository

```bash
git clone https://github.com/aazim11488/Banking-System.git
```

### 2. Navigate to the Project Folder

```bash
cd Banking-System
```

### 3. Create a Virtual Environment

```bash
py -m venv .venv
```

### 4. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

If PowerShell blocks script execution, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

Then activate the environment again:

```powershell
.venv\Scripts\Activate.ps1
```

For Windows Command Prompt:

```cmd
.venv\Scripts\activate.bat
```

### 5. Install Required Dependencies

```bash
py -m pip install -r requirements.txt
```

### 6. Run the Application

```bash
py app.py
```

### 7. Open the Application in Your Browser

Visit:

```text
http://127.0.0.1:5000
```

Your Banking Management System should now be running successfully!

**Important:** Do not open `index.html` directly. Run the Flask application and access it through the local server address.

## 🗄️ Database

This project uses SQLite to store customer accounts and transaction records.

The database is automatically initialized when you run `app.py` for the first time.

Database tables:

- `accounts` – Stores customer account information and balances.
- `transactions` – Stores deposit and withdrawal records.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/accounts` | Get all accounts |
| POST | `/api/accounts` | Create a new account |
| GET | `/api/transactions` | Get transaction history |
| POST | `/api/transactions` | Deposit or withdraw money |
| GET | `/api/summary` | Get banking summary |

## 🧪 Sample Testing

Try the following operations:

1. Create a new customer account.
2. Deposit ₹1,000.
3. Withdraw ₹250.
4. Check the remaining balance: ₹750.
5. Try withdrawing ₹900. The system should reject the transaction due to insufficient balance.

## 🔒 Security Notice

This project is developed for educational and learning purposes only. It is not production-ready banking software and does not implement banking-grade authentication, encryption, or security safeguards.

Use only fictional customer information and sample financial data.

## 👨‍💻 Author

**Aazim Mushtaq**

GitHub: https://github.com/aazim11488

---

⭐ If you find this project useful, consider giving it a star on GitHub!