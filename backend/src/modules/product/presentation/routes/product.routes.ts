import express from "express";
import requireAuth from "../../../../presentation/middlewares/require.authentication.middleware";
import requireAdmin from "../../../../presentation/middlewares/require.admin.middleware";
import validate, { validateParams } from "../../../../presentation/middlewares/validate.middleware";
import IdParamSchema from "../../../../shared/presentation/schemas/id.param.schema";
import CreateProductRequestSchema from "../schemas/create.product.schema";
import UpdateProductRequestSchema from "../schemas/update.product.schema";
import type ProductController from "../controllers/product.controller";
import type ITokenService from "../../../user/application/interfaces/token.service.interface";

const productRouter = (controller: ProductController, tokenService: ITokenService) => {
    const router = express.Router();
    
    router.get("/all", controller.index);
    router.get("/:id", validateParams(IdParamSchema), controller.show);
    router.post("/", requireAuth(tokenService), requireAdmin, validate(CreateProductRequestSchema), controller.store);
    router.put("/:id", requireAuth(tokenService), requireAdmin, validateParams(IdParamSchema), validate(UpdateProductRequestSchema), controller.update);
    router.delete("/:id", requireAuth(tokenService), requireAdmin, validateParams(IdParamSchema), controller.destroy);

    return router;
};

export default productRouter;
