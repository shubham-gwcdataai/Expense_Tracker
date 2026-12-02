from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from models.expense import Expense
from core.db import get_db
from schemas.expense import ExpenseBase, ResponseExpense

expense_router = APIRouter(
    prefix="/expenses",
)

@expense_router.post("/")
def create_expense(expense: ExpenseBase, db: Session = Depends(get_db)):
    new_expense = Expense(
        title=expense.title,
        description=expense.description,
        amount=expense.amount,
        category_id=expense.category_id,
        show=expense.show,
        is_recurring=expense.is_recurring
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense

@expense_router.get("/category/{category_id}")
def get_expenses_by_category(category_id: int, db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.category_id == category_id).all()
    return expenses

@expense_router.get("/{expense_id}", response_model=ResponseExpense)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense

@expense_router.get("/")
def get_all_expenses(db: Session = Depends(get_db)):
    expenses = db.query(Expense).all()
    return expenses

@expense_router.put("/{expense_id}")
def update_expense(expense_id: int, expense: ExpenseBase, db: Session = Depends(get_db)):
    existing_expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not existing_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    existing_expense.title = expense.title
    existing_expense.description = expense.description
    existing_expense.amount = expense.amount
    existing_expense.category_id = expense.category_id
    existing_expense.show = expense.show
    existing_expense.is_recurring = expense.is_recurring
    
    db.commit()
    db.refresh(existing_expense)
    return existing_expense

@expense_router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    db.delete(expense)
    db.commit()
    return {"detail": "Expense deleted successfully"}


