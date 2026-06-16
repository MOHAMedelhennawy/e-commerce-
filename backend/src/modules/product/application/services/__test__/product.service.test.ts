import { expect, jest, beforeEach, test, describe } from '@jest/globals';
import Product from '../../../domain/entities/product';
import { createMockApplicationMapper, createMockProductRepository, createMockProductsEntities } from './mocks/product.service.mocks';
import ProductService from '../product.service';
import type IApplicationMapper from '../../../../../shared/application/interfaces/application.mapper.interface';
import type ProductResponseDTO from '../../dtos/product-response-dto';
import type IProductRepository from '../../../domain/repositories/product-repository-interface';
import ID from '../../../../../shared/domain/value-object/Id-object';
import { NotFoundError } from '../../../../../shared/domain/errors/domain.errors';

let mockProductRepository: jest.Mocked<IProductRepository>;
let mockMapper: jest.Mocked<IApplicationMapper<Product, ProductResponseDTO>>;
let service: ProductService;

beforeEach(() => {
    mockProductRepository = createMockProductRepository();
    mockMapper = createMockApplicationMapper();
    service = new ProductService(mockProductRepository, mockMapper);
});

describe("ProductService", () => {
    describe("getAllProducts()", () => {
        test("should return all existing products", async () => {
            const mockProducts = createMockProductsEntities();
            mockProductRepository.findAll.mockResolvedValue(mockProducts);

            const result = await service.getAllProducts();

            expect(mockMapper.toDTO).toHaveBeenCalledTimes(mockProducts.length);
            // expect(result)
        });

        test("should return empty list when no products exist", async () => {
            mockProductRepository.findAll.mockResolvedValue([]);

            const result = await service.getAllProducts();

            expect(mockMapper.toDTO).toHaveBeenCalledTimes(0);
            expect(result).toStrictEqual([]);
        });

        test("should throw an error when repository failed to fetch data", async () => {
            const dbError = new Error("Database connection failed");
            mockProductRepository.findAll.mockRejectedValue(dbError);
            await expect(service.getAllProducts()).rejects.toThrow(dbError);
        });
    });

    describe("getProductByID()", () => {
        test("should return founded product with passed id", async () => {
            const product = Product.create("mock", 44, 2);
            const productId = product.getId().toString();
            mockProductRepository.findUnique.mockResolvedValue(product);

            const result = await service.getProductByID(productId);

            expect(mockMapper.toDTO).toHaveBeenCalledWith(product);
        });
        test("should throw an error when product not found", async () => {
            const fakeProductId = ID.generate().toString();
            mockProductRepository.findUnique.mockResolvedValue(undefined);

            await expect(service.getProductByID(fakeProductId)).rejects.toThrow(NotFoundError);
        });

        test("should throw an error when invalid id is passed", async () => {
            await expect(service.getProductByID("badID")).rejects.toThrow();
        });
    });

    describe("updateProduct()", () => {
        test("should return updated product successfully", async () => {
            const product = Product.create("mock", 44, 2);
            const productId = product.getId().toString();
            const updatePayload = { title: "updated mock" };
            
            mockProductRepository.findUnique.mockResolvedValue(product);
            mockProductRepository.save.mockResolvedValue(product);

            await service.updateProduct(productId, updatePayload);

            expect(product.getTitle().toString()).toBe("updated mock"); // check that updateProduct was called
            expect(mockProductRepository.save).toHaveBeenCalledWith(product);
            expect(mockMapper.toDTO).toHaveBeenCalledWith(product);
        });
        test("should throw NotFoundError error when product with passed id not found", async () => {
            const fakeProductId = ID.generate().toString();
            const updatePayload = { title: "updated mock" };
            mockProductRepository.findUnique.mockResolvedValue(undefined);

            await expect(service.updateProduct(fakeProductId, updatePayload)).rejects.toThrow(NotFoundError);
        });
        test("should throw an error when invalid id is passed", async () => {
            await expect(service.updateProduct("badID", {})).rejects.toThrow();
        });
    })

    describe("deleteProduct()", () => {
        test("should delete product and repo.deleteById() to be called", async () => {
            const product = Product.create("mock", 44, 2);
            const productId = product.getId().toString();
            mockProductRepository.findUnique.mockResolvedValue(product);

            await service.deleteProduct(productId);

            expect(mockProductRepository.deleteById).toHaveBeenCalledWith(product.getId());
        });
        test("should throw NotFoundError error when passed id not found", async () => {
            const fakeProductId = ID.generate().toString();
            mockProductRepository.findUnique.mockResolvedValue(undefined);

            await expect(service.deleteProduct(fakeProductId)).rejects.toThrow(NotFoundError);
        });
        test("should throw an error when invalid id is passed", async () => {
            await expect(service.deleteProduct("badID")).rejects.toThrow();
        });
    })
})