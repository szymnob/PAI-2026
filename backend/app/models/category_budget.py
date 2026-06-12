from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from ..db.database import Base


class CategoryBudget(Base):
    __tablename__ = "category_budgets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    monthly_limit = Column(Float, nullable=False)
    created_at = Column(String, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="categories")
    transactions = relationship(
        "Transaction", back_populates="category", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<CategoryBudget(id={self.id}, user_id={self.user_id}, name={self.name}, limit={self.monthly_limit})>"
