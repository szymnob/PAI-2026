"""Seed data script for initial database population."""
from sqlalchemy.orm import Session
from datetime import datetime
from app.db.database import SessionLocal
from app.models.user import User
from app.models.category_budget import CategoryBudget
from app.models.transaction import Transaction
from app.core.security import hash_password


def seed_data():
    """Populate database with sample data."""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(User).first():
            print("Database already seeded, skipping...")
            return
        
        # Create sample user
        user = User(
            email="user@example.com",
            hashed_password=hash_password("password123"),
            role="user"
        )
        db.add(user)
        db.flush()
        
        # Create sample categories
        categories = [
            CategoryBudget(
                user_id=user.id,
                name="Groceries",
                monthly_limit=500.0
            ),
            CategoryBudget(
                user_id=user.id,
                name="Transportation",
                monthly_limit=300.0
            ),
            CategoryBudget(
                user_id=user.id,
                name="Entertainment",
                monthly_limit=200.0
            ),
            CategoryBudget(
                user_id=user.id,
                name="Utilities",
                monthly_limit=150.0
            ),
        ]
        db.add_all(categories)
        db.flush()
        
        # Create sample transactions (April, May, June 2026)
        transactions = [
            # ── April 2026 ──
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=3500.00, title="Salary",
                date="2026-04-01", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=450.00, title="Freelance work",
                date="2026-04-10", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=62.30, title="Weekly groceries",
                date="2026-04-05", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[1].id,
                amount=45.00, title="Gas",
                date="2026-04-08", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[2].id,
                amount=35.00, title="Cinema night",
                date="2026-04-12", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[3].id,
                amount=95.00, title="Electricity bill",
                date="2026-04-15", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=78.40, title="Farmer's market",
                date="2026-04-20", type="expense"
            ),
            # ── May 2026 ──
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=3500.00, title="Salary",
                date="2026-05-01", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=200.00, title="Side project income",
                date="2026-05-14", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=350.00, title="Freelance work",
                date="2026-05-22", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=55.90, title="Weekly groceries",
                date="2026-05-03", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[1].id,
                amount=40.00, title="Bus pass",
                date="2026-05-05", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[2].id,
                amount=60.00, title="Concert tickets",
                date="2026-05-10", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[3].id,
                amount=110.00, title="Water and gas bill",
                date="2026-05-12", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[1].id,
                amount=52.00, title="Gas",
                date="2026-05-18", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=43.25, title="Bakery and deli",
                date="2026-05-25", type="expense"
            ),
            # ── June 2026 ──
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=3500.00, title="Salary",
                date="2026-06-01", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=275.00, title="Freelance work",
                date="2026-06-08", type="income"
            ),
            Transaction(
                user_id=user.id, category_id=categories[3].id,
                amount=89.00, title="Electricity bill",
                date="2026-06-01", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=45.50, title="Weekly shopping",
                date="2026-06-10", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[0].id,
                amount=32.75, title="Farmer's market",
                date="2026-06-11", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[1].id,
                amount=50.00, title="Gas",
                date="2026-06-12", type="expense"
            ),
            Transaction(
                user_id=user.id, category_id=categories[2].id,
                amount=25.00, title="Movie tickets",
                date="2026-06-12", type="expense"
            ),
        ]
        db.add_all(transactions)
        
        db.commit()
        print("✓ Database seeded successfully")
        print(f"  - Created user: {user.email}")
        print(f"  - Created {len(categories)} categories")
        print(f"  - Created {len(transactions)} transactions")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
