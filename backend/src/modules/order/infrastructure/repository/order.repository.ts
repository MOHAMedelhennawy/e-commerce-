import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import Order from "../../domain/entities/order";
import type IOrderRepository from "../../domain/repositories/order.repository.interface";

type OrderDeleget = PrismaClient["orders"]

export default class OrderRepository implements IOrderRepository {
    constructor(private model: OrderDeleget) {}

    async add(order: Order, tx?: Prisma.TransactionClient): Promise<void> {
        const orderClient = tx ? tx.orders : this.model;

        await orderClient.create({
            data: {
                id: order.getId().toString(),
                user_id: order.getUserId().toString(),
                total_cost: order.getTotalCost().toNumber(),
                status: "pending",
                order_items: {
                    create: order.getItems().map((item) => ({
                        product_id: item.getProductId().toString(),
                        quantity: item.getQuantity(),
                        price: item.getPrice().toNumber(),
                    })),
                }
            },
        })
    }
}