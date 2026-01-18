import { Event } from '~/events/domain/event';
import { EventEntity } from '~/events/infrastructure/persistence/relational/entities/event.entity';

export class EventMapper {
    static toDomain(raw: EventEntity): Event {
        const domainEntity = new Event();
        domainEntity.id = raw.id;
        domainEntity.name = raw.name;
        domainEntity.description = raw.description;
        domainEntity.startAt = raw.startAt;
        domainEntity.endAt = raw.endAt;
        domainEntity.createdAt = raw.createdAt;
        domainEntity.updatedAt = raw.updatedAt;

        return domainEntity;
    }

    static toPersistence(domainEntity: Event): EventEntity {
        const persistenceEntity = new EventEntity();
        if (domainEntity.id) {
            persistenceEntity.id = domainEntity.id;
        }
        persistenceEntity.name = domainEntity.name;
        persistenceEntity.description = domainEntity.description;
        persistenceEntity.startAt = domainEntity.startAt;
        persistenceEntity.endAt = domainEntity.endAt;
        persistenceEntity.createdAt = domainEntity.createdAt;
        persistenceEntity.updatedAt = domainEntity.updatedAt;

        return persistenceEntity;
    }
}
