interface IApplicationMapper<TEntity, OutputDTO> {
    toDTO(entity: TEntity): OutputDTO,
}

export type { IApplicationMapper as default };