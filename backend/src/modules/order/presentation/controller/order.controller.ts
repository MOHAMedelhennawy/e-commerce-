import type { RequestHandler } from "express";
import CheckoutUseCase from "../../application/use-cases/checkout.order.use.case"

export default class OrderController {
    constructor(
        private checkoutService: CheckoutUseCase
    ){}

    checkout: RequestHandler = async (req, res, next) => {
        const userId = req.user?.user_id!;

        await this.checkoutService.execute({ userId })

        res.status(201).json({
            status: "success",
            message: "Order placed successfully",
        });
    }
} 