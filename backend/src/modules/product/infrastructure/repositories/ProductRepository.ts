import ID from "../../../../shared/domain/value-object/Id-object";
import Product from "../../domain/entities/product";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type ProductRow from "../types/productRow"
import type IPersistencMapper from "../../../../shared/infrastructure/interfaces/persistenc.mapper.interface";
import type IProductRepository from "../../domain/repositories/product-repository-interface";

type ProductDelegate = PrismaClient["product"]

class ProductRepository implements IProductRepository<Prisma.TransactionClient> {
    private model: ProductDelegate;
    private mapper: IPersistencMapper<Product, ProductRow>;

    constructor(model: ProductDelegate, mapper: IPersistencMapper<Product, ProductRow>) {
        this.model = model;
        this.mapper = mapper;
    }

    async findManyByIds(ids: ID[], tx?: Prisma.TransactionClient): Promise<Product[] | undefined> {
        if (ids.length === 0) return [];

        const productClient = tx?.product ?? this.model;
        const rows = await productClient.findMany({
            where: {
                id: { in: ids.map((id) => id.toString()) },
            },
        });

        if (rows.length !== ids.length) return undefined;

        return rows.map(
            row => this.mapper.toDomain(row)
        );
    }

    async saveMany(products: Product[], tx?: Prisma.TransactionClient): Promise<void> {
        const productClient = tx ? tx.product : this.model;

        await Promise.all(products.map(
            product =>
                productClient.update({
                    where: {
                        id: product.getId().toString(),
                    },
                    data: this.mapper.toPersistence(product),
                })
        ))
    }

    async findUnique(id: ID): Promise<Product | undefined> {
        const row = await this.model.findFirst({ where: { id: id.toString() } });
        return row ? this.mapper.toDomain(row) : undefined;
    }

    async findAll(): Promise<Product[]> {
        const rows = await this.model.findMany();
        return rows.map(
            row => this.mapper.toDomain(row),
        )
    }

    async save(product: Product): Promise<Product> {
        const data = this.mapper.toPersistence(product);

        const row = await this.model.update({
            where: { id: data.id },
            data,
        })

        return this.mapper.toDomain(row);
    }
    
    async create(product: Product): Promise<Product> {
        const data = this.mapper.toPersistence(product);
        const row = await this.model.create({ data })
        return this.mapper.toDomain(row);
    }

    async deleteById(id: ID): Promise<void> {
        await this.model.delete({ where: { id: id.toString() } });
    }
}

export default ProductRepository;
