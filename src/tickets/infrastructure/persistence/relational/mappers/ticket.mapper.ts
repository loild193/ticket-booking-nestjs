import { Ticket } from '~/tickets/domain/ticket'
import { TicketEntity } from '~/tickets/infrastructure/persistence/relational/entities/ticket.entity'

export class TicketMapper {
    static toDomain(raw: TicketEntity): Ticket {
        const domainEntity = new Ticket()
        domainEntity.id = raw.id
        domainEntity.eventId = raw.eventId
        domainEntity.name = raw.name
        domainEntity.price = raw.price
        domainEntity.status = raw.status
        domainEntity.createdAt = raw.createdAt
        domainEntity.updatedAt = raw.updatedAt

        return domainEntity
    }

    static toPersistence(domainEntity: Ticket): TicketEntity {
        const persistenceEntity = new TicketEntity()
        if (domainEntity.id) {
            persistenceEntity.id = domainEntity.id
        }
        persistenceEntity.eventId = domainEntity.eventId
        persistenceEntity.name = domainEntity.name
        persistenceEntity.price = domainEntity.price
        persistenceEntity.status = domainEntity.status
        persistenceEntity.createdAt = domainEntity.createdAt
        persistenceEntity.updatedAt = domainEntity.updatedAt

        return persistenceEntity
    }
}
