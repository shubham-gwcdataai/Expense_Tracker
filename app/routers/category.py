from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.db import get_db
from models.category import Category

category_router = APIRouter(prefix="/categories", tags=["categories"])


@category_router.get("/")
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.name).all()
