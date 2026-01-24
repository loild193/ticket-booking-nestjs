import { Order } from '~/orders/domain/order'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

export abstract class OrderRepository {
    abstract findManyWithPagination({
        paginationOptions,
        userId,
    }: {
        paginationOptions: IPaginationOptions
        userId?: number
    }): Promise<Order[]>

    abstract findById(id: Order['id']): Promise<NullableType<Order>>

    abstract create(data: Order): Promise<Order>

    abstract findPendingByUserId(userId: number): Promise<Order[]>

    abstract update(id: Order['id'], payload: Partial<Order>): Promise<Order>

    abstract findExpiredPendingOrders(expirationDate: Date): Promise<Order[]>

    abstract findByPaymentIntentId(paymentIntentId: string): Promise<NullableType<Order>>
}
