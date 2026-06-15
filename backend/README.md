# Backend - FinFlow Personal Budget Assistant

Backend REST API zbudowany w FastAPI z obsługą JWT authentication i PostgreSQL.

## 📋 Struktura

```
backend/
├── app/
│   ├── models/          # SQLAlchemy ORM models
│   ├── schemas/         # Pydantic validation schemas  
│   ├── api/
│   │   └── routes/      # API endpoints
│   ├── core/
│   │   ├── config.py    # Settings
│   │   └── security.py  # JWT & password utilities
│   ├── db/
│   │   └── database.py  # SQLAlchemy setup
│   └── main.py          # FastAPI app entry point
├── alembic/             # Database migrations
├── scripts/
│   └── seed.py          # Sample data injection
├── requirements.txt     # Dependencies
├── Dockerfile
├── entrypoint.sh        # Container startup script
└── alembic.ini          # Alembic config
```

## 🛠️ Setup

### Requirements
- Python 3.11+
- PostgreSQL 12+
- pip/poetry

### Installation

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Unix/Mac
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Seed database (optional)
python -m scripts.seed

# Run server
uvicorn app.main:app --reload
```

API will be available at `http://localhost:8000`

## 📦 Dependencies

- **fastapi** - Web framework
- **sqlalchemy** - ORM
- **alembic** - Migrations
- **python-jose** - JWT tokens
- **passlib** - Password hashing
- **pydantic** - Data validation
- **psycopg2** - PostgreSQL driver
- **uvicorn** - ASGI server

## 🔑 Key Features

- JWT authentication with 30-minute TTL
- Role-based access (user/admin)
- Bcrypt password hashing
- Input validation via Pydantic
- CORS support
- PostgreSQL with Alembic migrations

## 📝 Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/finflow_db
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

## 🗄️ Database Schema

### Users
- id (PK)
- email (unique)
- hashed_password
- role (user/admin)
- created_at

### CategoryBudgets  
- id (PK)
- user_id (FK)
- name
- monthly_limit
- created_at

### Transactions
- id (PK)
- user_id (FK)
- category_id (FK)
- amount
- title
- date
- type (income/expense)
- created_at
