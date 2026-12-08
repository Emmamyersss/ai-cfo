from decimal import Decimal
import pytest
from pydantic import ValidationError
from app.schemas import TransactionCreate


def test_positive_decimal_amount_is_preserved():
    record = TransactionCreate(business_id="b1", kind="expense", amount=Decimal("12.34"), category="Rent", transaction_date="2026-01-10")
    assert record.amount == Decimal("12.34")


def test_negative_amount_is_rejected():
    with pytest.raises(ValidationError):
        TransactionCreate(business_id="b1", kind="expense", amount=Decimal("-1"), category="Rent", transaction_date="2026-01-10")


def test_amount_with_excess_precision_is_rejected():
    with pytest.raises(ValidationError):
        TransactionCreate(business_id="b1", kind="expense", amount=Decimal("1.234"), category="Rent", transaction_date="2026-01-10")
