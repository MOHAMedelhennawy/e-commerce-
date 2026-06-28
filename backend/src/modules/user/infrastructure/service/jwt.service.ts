import jwt from "jsonwebtoken";
import config from "../../../../config/env";
import ERROR from "../../../../shared/domain/errors/error.messages";
import Unauthorized from "../../../../shared/domain/errors/unauthorized.error";
import type ITokenService from "../../application/interfaces/token.service.interface";
import type { TPayload } from "../../application/interfaces/token.service.interface";

export default class JwtService implements ITokenService {
    private secret: string;

    constructor() {
        this.secret = config.JWT_SECRET;
    }

    sign(payload: TPayload): string {
        return jwt.sign(payload, this.secret, { expiresIn: "1d" });
    }

    verify(token: string): TPayload {
        try {
            return jwt.verify(token, this.secret) as TPayload;
        } catch {
            throw new Unauthorized(ERROR.AUTH.REQUIRED);
        }
    }
}