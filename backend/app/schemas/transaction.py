from pydantic import BaseModel, Field
from typing import Optional


class TransactionCreate(BaseModel):
    category_id: int = Field(..., example=1)
    amount: float = Field(..., gt=0, example=25.50)
    title: str = Field(..., min_length=1, max_length=255, example="Weekly shopping")
    date: str = Field(..., example="2026-06-13")
    type: str = Field(..., example="expense")


class TransactionUpdate(BaseModel):
    category_id: Optional[int] = None
    amount: Optional[float] = Field(None, gt=0)
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    date: Optional[str] = None
    type: Optional[str] = None


class TransactionResponse(BaseModel):
    id: int
    user_id: int
    category_id: int
    amount: float
    title: str
    date: str
    type: str
    created_at: str

    class Config:
        from_attributes = True
