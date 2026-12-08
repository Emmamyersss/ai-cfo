from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field


class BusinessCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    currency: str = Field(default="INR", pattern="^[A-Z]{3}$")


class TransactionCreate(BaseModel):
    business_id: str
    kind: Literal["revenue", "expense"]
    amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    category: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=500)
    transaction_date: date
    customer_name: str | None = Field(default=None, max_length=160)
    payment_status: Literal["paid", "pending", "overdue"] = "paid"


class ChatRequest(BaseModel):
    business_id: str
    question: str = Field(min_length=3, max_length=2000)
