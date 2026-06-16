import {describe, expect, test} from '@jest/globals';
import { repository } from "./index";
import { seedMultProducts, seedProduct } from './seeds/product.seed';
import ID from '../../../../../shared/domain/value-object/Id-object';
import Product from '../../../domain/entities/product';

describe("ProductRepository", () => {
    describe("findUnique()", () => {
        test("should return existing product", async () => {
            const product = await seedProduct();
            const productId = ID.create(product.id);
            
            const result = await repository.findUnique(productId);

            expect(result?.getId().toString()).toBe(product.id);
        });

        test("should return undefinded when product not found", async () => {
            const result = await repository.findUnique(ID.generate());
            expect(result).toBeUndefined();
        });
    });

    describe("findAll()", () => {
        test("should return all products that existing", async () => {
            const TABLE_LENGTH = 5
            await seedMultProducts(TABLE_LENGTH);

            const result = await repository.findAll();

            expect(result).toHaveLength(TABLE_LENGTH);
            expect(result.every(p => p instanceof Product)).toBe(true);
        });

        test("should return empty list when no products exist", async () => {
            const result = await repository.findAll();

            expect(result).toHaveLength(0);
            expect(result).toEqual([]);
        })
    });

    describe("findManyByIds()", () => {
        test("should return list of products", async () => {});
        test("should return empty list when no ids is passed", async () => {});
        test("should return empty array when no matches found", async () => {});
    });

    describe("save", () => {
        test("should update existing product and return updated domain object", async () => {
            const product = await seedProduct();
            const productEntity = Product.reconstitute(
                product.id,
                product.title,
                Number(product.price),
                product.stock,
                product.createdAt,
                product.updatedAt,
            );
            const updateSpec = { title: "Mock34", price: 40, stock: 0 };
            productEntity.updateProduct(updateSpec);

            await repository.save(productEntity);

            let result = await repository.findUnique(productEntity.getId());

            expect(result).toBeDefined();
            expect(result!.getId().toString()).toBe(product.id);
            expect(result!.getPrice().toNumber()).toBe(updateSpec.price);
            expect(result!.getTitle().toString()).toBe(updateSpec.title);
            expect(result!.getStock().toNumber()).toBe(updateSpec.stock);

        });
        test("should throw when product does not exist", async () => {
            const product = Product.create("mock", 50, 2);
            await expect(repository.save(product)).rejects.toThrow();
        });
    })

    describe("create()", () => {
        test("should persist product and return domain object", async () => {
            const product = Product.create("mock", 50, 2);
            const result = await repository.create(product);

            expect(result).toBeInstanceOf(Product);
            expect(result.getId().toString()).toBe(product.getId().toString());
        });
        test("should throw if product with same id already exists", async () => {
            const product = Product.create("mock", 50, 2);
            await repository.create(product);

            await expect(repository.create(product)).rejects.toThrow();
        });
    });

    describe("deleteById()", () => {
        test("should delete existing product", async () => {
            const product = Product.create("mock", 50, 2);
            const productId = product.getId();
            await repository.create(product);

            let result = await repository.findUnique(productId);

            expect(result).toBeDefined();
            expect(result?.getId().toString()).toBe(productId.toString());

            await repository.deleteById(productId);

            result = await repository.findUnique(productId);

            expect(result).toBeUndefined()
        });
        test("should throw when product does not exist", async () => {
            await expect(repository.deleteById(ID.generate())).rejects.toThrow();
        });
    });
})