import * as z from "zod";
import IdSchema from "../../../../shared/application/dtos/id.schema";

const ProductIdParamSchema = z.object({
    product_id: IdSchema,
});

export default ProductIdParamSchema;
