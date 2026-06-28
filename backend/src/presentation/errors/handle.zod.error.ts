import * as z from "zod";
import BadRequestError from "./bad.request.error";

export default function handleZodError(err: unknown): BadRequestError | undefined {
    if (err instanceof z.ZodError) {
        const errors: Record<string, string> = {};

        if (err.issues[0]?.path.length === 0) {
            errors.id = err.issues[0].message;
        } else {
            err.issues.forEach((error) => {
                const field = error.path[0]?.toString();
                if (field) {
                    errors[field] = error.message;
                }
            });
        }

        return new BadRequestError(errors);
    }

    return undefined;
}
