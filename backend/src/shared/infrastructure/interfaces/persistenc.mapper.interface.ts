interface IPersistencMapper<TEntity, TRow> {
    toDomain(row: TRow): TEntity;
    toPersistence(entity: TEntity): TRow;
}

export type { IPersistencMapper as default };