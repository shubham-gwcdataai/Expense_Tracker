from datetime import datetime

from pydantic import BaseModel, Field

class ExpenseBase(BaseModel):
    title: str = Field(..., max_length=100, description="Title of the expense")
    amount: float = Field(..., gt=0, description="Amount of the expense")
    category_id: int = Field(..., description="ID of the expense category")
    description: str | None = Field(None, description="Description of the expense")
    show: bool = Field(True, description="Whether to show the expense")
    is_recurring: bool = Field(False, description="Whether the expense recurs")

class ResponseExpense(ExpenseBase):
    id: int = Field(..., description="ID of the expense")
    date: datetime = Field(..., description="Date of the expense")

    model_config = {
        "from_attributes": True,
    }