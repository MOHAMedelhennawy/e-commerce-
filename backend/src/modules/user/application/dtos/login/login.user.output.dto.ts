import type UserOutputDTO from "../user.output.dto";

interface LoginUserOutputDTO extends UserOutputDTO {
    token: string
}

export type { LoginUserOutputDTO as default };