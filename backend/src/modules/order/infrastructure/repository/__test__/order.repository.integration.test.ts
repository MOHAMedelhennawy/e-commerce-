import {describe, expect, test} from '@jest/globals';
import User from "../../../../user/domain/entities/user";
import OrderItem from '../../../domain/entities/order.items';
import Money from '../../../../../shared/domain/value-object/money-object';
import ID from '../../../../../shared/domain/value-object/Id-object';
import { prisma } from "../../../../../infrastructure/database/prisma";
import Order from '../../../domain/entities/order';
import OrderRepository from '../order.repository';

const repository = new OrderRepository(prisma.orders);

const PRODUCT_ID_1 = ID.generate();
const PRODUCT_ID_2 = ID.generate();
const USER_ID = ID.generate();

async function seedUser() {
    return await prisma.users.create({
        data: {
            id: USER_ID.toString(),
            name: "user",
            email: "user@mail.com",
            password: "usEr@123Password",
            role: "USER",
            created_at: new Date(),
            updated_at: new Date(),
        }
    })
}

describe("OrderRepository", () => {
    describe("add()", () => {
        test("should store single order item", async () => {
            await seedUser();
            const orderItem = OrderItem.create(Money.create(40), 4, PRODUCT_ID_1);
            const order = Order.create(USER_ID, [orderItem])

            await repository.add(order)

            const storedOrder = await prisma.orders.findUnique({
                where: {
                    id: order.getId().toString(),
                },
                include: {
                    order_items: true,
                }
            })

            expect(storedOrder?.order_items).toHaveLength(1);
            expect(storedOrder?.user_id).toBe(USER_ID.toString());
            expect(storedOrder?.order_items[0].product_id).toBe(orderItem.getProductId().toString());
            expect(storedOrder?.order_items[0].order_id).toBe(order.getId().toString());
            expect(storedOrder?.order_items[0].quantity).toBe(orderItem.getQuantity());
        });

        test("should store multible order items", async () => {
            await seedUser();
            const orderItem1 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_1);
            const orderItem2 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_2);
            const order = Order.create(USER_ID, [orderItem1, orderItem2])

            await repository.add(order)

            const storedOrder = await prisma.orders.findUnique({
                where: {
                    id: order.getId().toString(),
                },
                include: {
                    order_items: true,
                }
            })

            expect(storedOrder?.order_items).toHaveLength(2);
        });

        test("should always set status as 'pending'", async () => {
            await seedUser();
            const orderItem1 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_1);
            const order = Order.create(USER_ID, [orderItem1])

            await repository.add(order)

            const storedOrder = await prisma.orders.findUnique({
                where: {
                    id: order.getId().toString(),
                },
                include: {
                    order_items: true,
                }
            })

            expect(storedOrder?.status).toBe("pending")
        });

        test("should set total_cost matching with domain layer", async () => {
            await seedUser();
            const orderItem1 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_1);
            const orderItem2 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_2);
            const order = Order.create(USER_ID, [orderItem1, orderItem2])

            await repository.add(order)

            const storedOrder = await prisma.orders.findUnique({
                where: {
                    id: order.getId().toString(),
                },
                include: {
                    order_items: true,
                }
            })

            expect(Number(storedOrder?.total_cost)).toBe(order.getTotalCost().toNumber())
        });

        test("should reject when userId not exist", async () => {
            const orderItem1 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_1);
            const orderItem2 = OrderItem.create(Money.create(40), 4, PRODUCT_ID_2);
            const order = Order.create(ID.generate(), [orderItem1, orderItem2])

            await expect(repository.add(order)).rejects.toThrow()
        });
    })
})