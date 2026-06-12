from sqlalchemy import Column, Integer, String, Float, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from ..db.database import Base


class TransactionType(str, enum.Enum):
    income = "income"
    expense = "expense"


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    category_id = Column(
        Integer, ForeignKey("category_budgets.id"), nullable=False, index=True
    )
    amount = Column(Float, nullable=False)
    title = Column(String(255), nullable=False)
    date = Column(String, nullable=False)
    type = Column(SQLEnum(TransactionType), default=TransactionType.expense, nullable=False)
    created_at = Column(String, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="transactions")
    category = relationship("CategoryBudget", back_populates="transactions")

    def __repr__(self):
        return f"<Transaction(id={self.id}, user_id={self.user_id}, category_id={self.category_id}, amount={self.amount}, type={self.type})>"
