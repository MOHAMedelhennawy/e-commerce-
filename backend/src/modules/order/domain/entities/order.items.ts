import ID from "../../../../shared/domain/value-object/Id-object";
import Money from "../../../../shared/domain/value-object/money-object";
import { ValidationError } from "../../../../shared/domain/errors/domain.errors";
import ERROR from "../../../../shared/domain/errors/error.messages";

export default class OrderItem {
    constructor(
        private price: Money,
        private quantity: number,
        private productId: ID
    ) {}

    getProductId() {
        return this.productId;
    }

    getQuantity() {
        return this.quantity;
    }

    getPrice() {
        return this.price;
    }

    getTotal(): Money {
        return this.price.multiply(this.quantity);
    }
    
    static create(price: Money, quantity: number, productId: ID): OrderItem {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new ValidationError(ERROR.PRODUCT.AMOUNT.INVALID);
        }

        return new OrderItem(
            price,
            quantity,
            productId,
        );
    }
}