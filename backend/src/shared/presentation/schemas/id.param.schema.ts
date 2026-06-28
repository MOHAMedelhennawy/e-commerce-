import * as z from "zod";
import IdSchema from "../../application/dtos/id.schema";

const IdParamSchema = z.object({
    id: IdSchema,
});

export default IdParamSchema;
