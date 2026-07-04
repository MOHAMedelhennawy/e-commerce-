import ID from "../../../../shared/domain/value-object/Id-object";
import Auditable from "../../../../shared/domain/entities/Auditable";
import OrderItem from "./order.items";
import Money from "../../../../shared/domain/value-object/money-object"
import { ValidationError } from "../../../../shared/domain/errors/domain.errors";
import ERROR from "../../../../shared/domain/errors/error.messages";

export default class Order extends Auditable {
    private constructor(
        id: ID,
        private user_id: ID,
        private items: OrderItem[],
        private totalCost: Money,
        created_at: Date,
        updated_at: Date,
    ) {
        super(id, created_at, updated_at)
    }

    getUserId() {
        return this.user_id;
    }

    getTotalCost() {
        return this.totalCost;
    }

    getItems() {
        return this.items;
    }

    static create(userId: ID, items: OrderItem[]): Order {
        if (items.length === 0)
            throw new ValidationError(ERROR.ORDER.EMPTY_ITEMS);

        let totalCost = Money.reconstitute(0);

        for (let item of items) {
            totalCost = totalCost.add(item.getTotal())
        }

        return new Order(
            ID.generate(),
            userId,
            items,
            totalCost,
            new Date(),
            new Date(),
        )
    }
}