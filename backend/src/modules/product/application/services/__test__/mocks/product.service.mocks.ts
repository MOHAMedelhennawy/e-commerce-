import { mock } from "jest-mock-extended";
import Product from "../../../../domain/entities/product";
import type IProductRepository from "../../../../domain/repositories/product-repository-interface";
import type ProductResponseDTO from "../../../dtos/product-response-dto";
import type IApplicationMapper from "../../../../../../shared/application/interfaces/application.mapper.interface";
import ID from "../../../../../../shared/domain/value-object/Id-object";

export const createMockProductRepository = () => mock<IProductRepository>();

export const createMockApplicationMapper = () => mock<IApplicationMapper<Product, ProductResponseDTO>>();

export const createMockProductsEntities = (): Product[] => {
    
    return [
            Product.create("Mock1", 30, 3),
            Product.create("mock2", 50, 2),
            Product.create("mock2", 20, 6),
        ]
}

