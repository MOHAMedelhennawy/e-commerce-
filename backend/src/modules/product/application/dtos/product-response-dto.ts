interface ProductResponseDTO {
    id: string;
    title: string;
    price: number;
    stock: number;
    createdAt: Date;
}

export type { ProductResponseDTO as default };