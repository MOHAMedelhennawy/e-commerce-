import express from "express";
import OrderController from "../controller/order.controller";
import requireAuth from "../../../../presentation/middlewares/require.authentication.middleware";
import type ITokenService from "../../../user/application/interfaces/token.service.interface";

const OrderRoutes = (controller: OrderController, tokenService: ITokenService) => {
    const router = express.Router();

    router.post("/checkout", requireAuth(tokenService), controller.checkout);

    return router;
};

export default OrderRoutes;