import { InsufficientStockError, ValidationError } from "../../domain/errors/domain.errors";
import ERROR from "../../domain/errors/error.messages";
import { PRODUCT_LIMITS } from "../..//domain/constants/domain.constants";

export default class Stock {
    private constructor(private readonly amount: number){}

    toNumber(): number {
        return this.amount;
    }

    isAvialable() {
        return this.hasEnough(1);
    }

    hasEnough(amount: number): boolean {
        if (amount < 0) {
            throw new ValidationError(ERROR.PRODUCT.AMOUNT.INVALID);
        }

        if (amount === 0) {
            return true;
        }

        return this.amount >= amount;
    }

    decrease(amount: number): Stock {
        if (amount < 0) {
            throw new ValidationError(ERROR.PRODUCT.AMOUNT.INVALID);
        }

        if (amount === 0) {
            return this;
        }

        if (this.amount < amount) {
            throw new InsufficientStockError(ERROR.PRODUCT.OUT_OF_STOCK);
        }

        return new Stock(this.amount - amount);
    }

    static create(amount: number): Stock {
        if (amount == null || amount < PRODUCT_LIMITS.STOCK.MIN) {
            throw new ValidationError(ERROR.PRODUCT.STOCK.INVALID);
        }

        return new Stock(amount);
    }

    static reconstitute(amount: number): Stock {
        return new Stock(amount);
    }
}