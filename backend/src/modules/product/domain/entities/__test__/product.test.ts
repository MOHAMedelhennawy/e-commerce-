import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import Product from '../product';
import { InsufficientStockError, ValidationError } from '../../../../../shared/domain/errors/domain.errors';

describe('Product', () => {
    let product: Product;
    beforeEach(() => { product = Product.create("mock", 500, 3) });

    describe('isAvailable()', () => {
        test("should return true when default to amount=1 when no argument is passed", () => {
            expect(product.isAvailable()).toBe(true);
        });
        test("should return true when requested amount less than stock", () => {
            expect(product.isAvailable(2)).toBe(true);
        })
        test("should return true when requested amount equal to stock", () => {
            expect(product.isAvailable(3)).toBe(true);
        });
        test("should return false when requested amount greater than stock", () => {
            expect(product.isAvailable(4)).toBe(false);
        })
        test("should return false when default to amount=1 when no argument is passed and product out of stock", () => {
            product = Product.create("mock", 500, 0);
            expect(product.isAvailable()).toBe(false)
        })
        test("should return true when amount is zero", () => {
            expect(product.isAvailable(0)).toBe(true);
        });
        test("should throw an ValidationError when amount is negative", () => {
            expect(() => product.isAvailable(-5)).toThrow(ValidationError);
        });
        test("should return true when stock is exactly 1 and amount is 1", () => {
            product = Product.create("mock", 500, 1);
            expect(product.isAvailable(1)).toBe(true);
        });
        test("should return false when stock is exactly 1 and amount is 2", () => {
            product = Product.create("mock", 500, 1);
            expect(product.isAvailable(2)).toBe(false);
        });
    });
    
    describe('decreaseStock()', () => {
        test("should decrease stock by the given amount", () => {
            product.decreaseStock(2);
            expect(product.getStock().toNumber()).toBe(1);
        });
        test("should reduce stock to zero when amount equals total stock", () => {
            product.decreaseStock(3);
            expect(product.getStock().toNumber()).toBe(0);
        });
        test("should throw InsufficientStockError when decreasing below zero", () => {
            expect(() => product.decreaseStock(4)).toThrow(InsufficientStockError);
        });
        test("should do nothing when decreasing by zero", () => {
            product.decreaseStock(0);
            expect(product.getStock().toNumber()).toBe(3);
        });
        test("should allow multiple sequential decreases", () => {
            product.decreaseStock(1);
            product.decreaseStock(2);
            expect(product.getStock().toNumber()).toBe(0);
        });
        test("should throw InsufficientStockError when stock is already zero", () => {
            product = Product.create("mock", 500, 0);
            expect(() => product.decreaseStock(1)).toThrow(InsufficientStockError);
        });
        test("should throw InsufficientStockError after depleting stock and trying again", () => {
            product.decreaseStock(3);
            expect(() => product.decreaseStock(1)).toThrow(InsufficientStockError);
        });
    });

    describe('updateProduct()', () => {
        test("should update title only when only title is provided", () => {
            product.updateProduct({ title: "new title" });
            expect(product.getTitle().toString()).toBe("new title");
            expect(product.getPrice().toNumber()).toBe(500);
            expect(product.getStock().toNumber()).toBe(3);
        });

        test("should update price only when only price is provided", () => {
            product.updateProduct({ price: 999 });
            expect(product.getPrice().toNumber()).toBe(999);
            expect(product.getTitle().toString()).toBe("mock");
            expect(product.getStock().toNumber()).toBe(3);
        });

        test("should update stock only when only stock is provided", () => {
            product.updateProduct({ stock: 10 });
            expect(product.getStock().toNumber()).toBe(10);
            expect(product.getTitle().toString()).toBe("mock");
            expect(product.getPrice().toNumber()).toBe(500);
        });

        test("should update all fields when all are provided", () => {
            product.updateProduct({ title: "new title", price: 999, stock: 10 });
            expect(product.getTitle().toString()).toBe("new title");
            expect(product.getPrice().toNumber()).toBe(999);
            expect(product.getStock().toNumber()).toBe(10);
        });

        test("should not change any field when empty object is passed", () => {
            product.updateProduct({});
            expect(product.getTitle().toString()).toBe("mock");
            expect(product.getPrice().toNumber()).toBe(500);
            expect(product.getStock().toNumber()).toBe(3);
        });

        test("should not change fields when undefined is passed explicitly", () => {
            product.updateProduct({ title: undefined, price: undefined, stock: undefined });
            expect(product.getTitle().toString()).toBe("mock");
            expect(product.getPrice().toNumber()).toBe(500);
            expect(product.getStock().toNumber()).toBe(3);
        });

        test("should update updatedAt timestamp via touch()", () => {
            const before = product.getTimestamps().updatedAt.getTime();
            jest.useFakeTimers({ advanceTimers: true });
            jest.advanceTimersByTime(1000);
            product.updateProduct({ title: "new title" });
            const after = product.getTimestamps().updatedAt.getTime();
            expect(after).toBeGreaterThan(before);
            jest.useRealTimers();
        });

        test("should call touch() even when no fields are provided", () => {
            const before = product.getTimestamps().updatedAt.getTime();
            jest.useFakeTimers({ advanceTimers: true });
            jest.advanceTimersByTime(1000);
            product.updateProduct({});
            const after = product.getTimestamps().updatedAt.getTime();
            expect(after).toBeGreaterThan(before);
            jest.useRealTimers();
        });

        test("should throw ValidationError when title is too short", () => {
            expect(() => product.updateProduct({ title: "" })).toThrow(ValidationError);
        });

        test("should throw ValidationError when price is zero or negative", () => {
            expect(() => product.updateProduct({ price: 0 })).toThrow(ValidationError);
            expect(() => product.updateProduct({ price: -1 })).toThrow(ValidationError);
        });

        test("should throw ValidationError when stock is negative", () => {
            expect(() => product.updateProduct({ stock: -1 })).toThrow(ValidationError);
        });
    })
})