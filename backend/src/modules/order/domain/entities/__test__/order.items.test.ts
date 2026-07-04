import {describe, expect, test} from '@jest/globals';
import ID from '../../../../../shared/domain/value-object/Id-object';
import OrderItem from '../order.items';
import Money from '../../../../../shared/domain/value-object/money-object';
import { ValidationError } from '../../../../../shared/domain/errors/domain.errors';

describe("OrderItem", () => {
    const productId = ID.generate();

    describe("create()", () => {
        test("should create new item with the passed product id", () => {
            const item = OrderItem.create(
                Money.create(40),
                3,
                productId
            )

            expect(item.getProductId()).toBe(productId);
            expect(item.getProductId()).toBeInstanceOf(ID);
            expect(item.getPrice()).toBeInstanceOf(Money);
        });

        test.each([-1, 0, undefined, null, "badPrice"])(
            "should throw error when price is %i", (invalidPrice) => {
                expect(() => OrderItem.create(Money.create(invalidPrice as number), 4, productId)
            ).toThrow(ValidationError);
        })

        test("should accept when price of 1 as the minimum valid amount ", () => {
            const item = OrderItem.create(
                Money.create(1),
                4,
                productId
            )

            expect(item.getPrice().toNumber()).toBe(1);
        });

        test.each([-1, 0, undefined, null, "badQuant"])(
            "should throw error when quantity is %i", (invalidQuant) => {
                expect(() => OrderItem.create(Money.create(40), invalidQuant as number, productId)
            ).toThrow(ValidationError);    
        })

        test("should accept when quantity of 1 as the minimum valid amount ", () => {
            const item = OrderItem.create(
                Money.create(40),
                1,
                productId
            )

            expect(item.getQuantity()).toBe(1);
        });
    });

    describe("getTotal()", () => {
        test("should multiply price by quantity", () => {
            const item = OrderItem.create(
                Money.create(40),
                3,
                productId
            )


            expect(item.getTotal().toNumber()).toBe(120);
        })

        test("should return the quantity itself when quantity is 1", () => {
            const item = OrderItem.create(
                Money.create(40),
                1,
                productId
            )

            expect(item.getTotal().toNumber()).toBe(40);
        });
    })
})