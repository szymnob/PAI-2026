from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...db.database import get_db
from ...models.category_budget import CategoryBudget
from ...models.user import User
from ...schemas.category_budget import CategoryBudgetCreate, CategoryBudgetResponse, CategoryBudgetUpdate
from ...core.security import get_current_user

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.post("", response_model=CategoryBudgetResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    category: CategoryBudgetCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new category budget."""
    db_category = CategoryBudget(
        user_id=current_user["user_id"],
        name=category.name,
        monthly_limit=category.monthly_limit
    )
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.get("", response_model=List[CategoryBudgetResponse])
def get_categories(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all categories for the current user."""
    categories = db.query(CategoryBudget).filter(
        CategoryBudget.user_id == current_user["user_id"]
    ).all()
    return categories


@router.get("/{category_id}", response_model=CategoryBudgetResponse)
def get_category(
    category_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific category."""
    category = db.query(CategoryBudget).filter(
        CategoryBudget.id == category_id,
        CategoryBudget.user_id == current_user["user_id"]
    ).first()
    
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    return category


@router.put("/{category_id}", response_model=CategoryBudgetResponse)
def update_category(
    category_id: int,
    category: CategoryBudgetUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a category."""
    db_category = db.query(CategoryBudget).filter(
        CategoryBudget.id == category_id,
        CategoryBudget.user_id == current_user["user_id"]
    ).first()
    
    if not db_category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    if category.name:
        db_category.name = category.name
    if category.monthly_limit:
        db_category.monthly_limit = category.monthly_limit
    
    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a category."""
    db_category = db.query(CategoryBudget).filter(
        CategoryBudget.id == category_id,
        CategoryBudget.user_id == current_user["user_id"]
    ).first()
    
    if not db_category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    db.delete(db_category)
    db.commit()
