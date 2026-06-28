import type UserOutputDTO from "../user.output.dto";

interface RegisterUserOutputDTO extends UserOutputDTO{
    token: string,
}

export type { RegisterUserOutputDTO as default };