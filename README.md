<<<<<<< HEAD
# Banking Management System — Python Backend

A college-level educational project using:
- Frontend: HTML, CSS, JavaScript
- Backend: Python with Flask
- Database: SQLite

## Run in VS Code (Windows)
1. Install Python 3.
2. Extract this ZIP and open this folder in VS Code.
3. Open Terminal → New Terminal.
4. (Recommended) Create a virtual environment:
   `py -m venv .venv`
5. Activate it:
   PowerShell: `.venv\Scripts\Activate.ps1`
   If PowerShell blocks activation, use Command Prompt:
   `.venv\Scripts\activate.bat`
6. Install Flask:
   `py -m pip install -r requirements.txt`
7. Start the backend:
   `py app.py`
8. Open your browser at `http://127.0.0.1:5000`.

Do not double-click index.html for this version. Open the local Flask address above so the frontend can communicate with the Python backend.

## Database
The file `banking.db` is created automatically in this folder on first run. SQLite stores accounts and transactions persistently.

## Demonstration
Create a sample account, deposit Rs. 1,000, withdraw Rs. 250, view the remaining Rs. 750 balance and inspect transaction history and summary.

## Main backend routes
- `GET /api/accounts` — list accounts
- `POST /api/accounts` — create an account
- `GET /api/transactions` — list transactions
- `POST /api/transactions` — deposit or withdraw
- `GET /api/summary` — totals

## Important
This is a classroom simulation, not production banking software. It does not include secure user login, encryption, or banking-grade security. Use only fictional sample data.
=======
# Banking-System
>>>>>>> 8939d514f521eb1b4319ece275a69a9c5bb1016c
