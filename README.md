# WhatsApp Automation System

Converted to Django (Backend) and React (Frontend).

## Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL Server (optional, defaults to SQLite if not configured or fallback) - The environment is configured for MySQL, please check `backend/.env`.

## Backend Setup (Django)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure database in `.env` if using MySQL.

5. Run migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. Create a superuser:
   ```bash
   python manage.py createsuperuser
   ```

7. Run the development server:
   ```bash
   python manage.py runserver
   ```

## Frontend Setup (React)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

## Features

- **Dashboard**: Overview of message stats.
- **Authentication**: Secure login with JWT.
- **Contacts**: Manage customers (API endpoint ready).
- **Messages**: Send and view message logs (API endpoint ready).
- **Premium UI**: Modern, dark-themed interface.
