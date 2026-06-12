from pydantic import BaseModel, Field
from typing import Optional


class CategoryBudgetCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, example="Groceries")
    monthly_limit: float = Field(..., gt=0, example=500.0)


class CategoryBudgetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    monthly_limit: Optional[float] = Field(None, gt=0)


class CategoryBudgetResponse(BaseModel):
    id: int
    user_id: int
    name: str
    monthly_limit: float
    created_at: str

    class Config:
        from_attributes = True
