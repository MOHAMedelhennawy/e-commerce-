import {describe, expect, test} from '@jest/globals';
import ID from '../../../../../shared/domain/value-object/Id-object';
import OrderItem from '../order.items';
import Money from '../../../../../shared/domain/value-object/money-object';
import Order from '../order';
import { ValidationError } from '../../../../../shared/domain/errors/domain.errors';

describe("Order", () => {
    const productId = ID.generate();
    const userId = ID.generate();

    const seedItem = () => {
        return OrderItem.create(
            Money.create(40),
            5,
            productId,
        )
    }

    describe("create()", () => {
        test("should create an order with the given userId", () => {
            const items: OrderItem[] = [];

            items.push(seedItem());
            const order = Order.create(userId, items)

            expect(order.getUserId()).toBe(userId)
        });

        test("should throw error when pass empty items list", () => {
            expect(() => Order.create(ID.generate(), [])).toThrow(ValidationError)
        })

        test("should store the given items", () => {
            const item1 = seedItem();
            const item2 = seedItem();
            const order = Order.create(userId, [item1, item2]);

            expect(order.getItems().length).toBe(2);
            expect(order.getItems()).toContain(item1);
            expect(order.getItems()).toContain(item2);
        });

        test("should calculate total cost of single item", () => {
            const item = seedItem();
            const order = Order.create(userId, [item]);

            expect(order.getTotalCost().toNumber()).toBe(40 * 5);
        });

        test("should calculate total cost of multible items", () => {
            const item1 = seedItem();
            const item2 = seedItem();
            const item3 = seedItem();
            const order = Order.create(userId, [item1, item2, item3]);

            expect(order.getTotalCost().toNumber()).toBe(40 * 5 * 3);
        });
    })
})