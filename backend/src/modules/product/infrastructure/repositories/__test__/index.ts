import { prisma } from "../../../../../test/helpers";
import ProductPersistencMapper from "../../mappers/product.persistenc.mapper";
import ProductRepository from '../ProductRepository';

export { prisma };
export const model = prisma.product;
export const mapper = new ProductPersistencMapper();
export const repository = new ProductRepository(model, mapper);