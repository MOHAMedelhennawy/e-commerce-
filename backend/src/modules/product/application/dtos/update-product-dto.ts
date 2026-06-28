import type CreateProductInputDTO from "./create.product.dto";

interface UpdateProductInputDTO extends Partial<CreateProductInputDTO> {}

export type { UpdateProductInputDTO as default };
