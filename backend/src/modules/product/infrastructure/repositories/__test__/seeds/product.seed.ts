import ID from '../../../../../../shared/domain/value-object/Id-object'
import { model } from '../index'

export async function seedProduct() {
    return await model.create({
        data: {
            id: ID.generate().toString(),
            title: "mock",
            price: 500,
            stock: 40,
        }
    })
}

export async function seedMultProducts(TABLE_LENGTH: number) {
    for (let i = 0; i < TABLE_LENGTH; i++) {
        await model.create({
            data: {
                id: ID.generate().toString(),
                title: `mock_${i}`,
                price: 54,
                stock: 5
            }
        })
    }
}