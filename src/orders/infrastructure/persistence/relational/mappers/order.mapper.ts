import { Order } from '~/orders/domain/order'
import { OrderEntity } from '~/orders/infrastructure/persistence/relational/entities/order.entity'

export class OrderMapper {
    static toDomain(raw: OrderEntity): Order {
        const domainEntity = new Order()
        domainEntity.id = raw.id
        domainEntity.userId = raw.userId
        domainEntity.ticketId = raw.ticketId
        domainEntity.status = raw.status
        domainEntity.paymentIntentId = raw.paymentIntentId
        domainEntity.createdAt = raw.createdAt
        domainEntity.updatedAt = raw.updatedAt

        return domainEntity
    }

    static toPersistence(domainEntity: Order): OrderEntity {
        const persistenceEntity = new OrderEntity()
        if (domainEntity.id) {
            persistenceEntity.id = domainEntity.id
        }
        persistenceEntity.userId = domainEntity.userId
        persistenceEntity.ticketId = domainEntity.ticketId
        persistenceEntity.status = domainEntity.status
        persistenceEntity.paymentIntentId = domainEntity.paymentIntentId
        persistenceEntity.createdAt = domainEntity.createdAt
        persistenceEntity.updatedAt = domainEntity.updatedAt

        return persistenceEntity
    }
}
