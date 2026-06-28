import { type ZodSchema } from "zod";
import type { Request, Response, NextFunction } from "express";

const validate = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
    schema.parse(req.body);
    next();
};

export const validateParams = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
    schema.parse(req.params);
    next();
};

export default validate;
