from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.db import Base, engine
import models.user
import models.expense
import models.category
from routers.expense import expense_router
from routers.category import category_router
from models.category import Category
from core.db import LocalSession

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(expense_router)
app.include_router(category_router)


@app.on_event("startup")
def seed_categories():
    db = LocalSession()
    try:
        if db.query(Category).count() == 0:
            db.add_all([
                Category(name="Food"),
                Category(name="Transport"),
                Category(name="Shopping"),
                Category(name="Bills"),
                Category(name="Entertainment"),
                Category(name="Health"),
                Category(name="Other"),
            ])
            db.commit()
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Expense Tracker API!"}