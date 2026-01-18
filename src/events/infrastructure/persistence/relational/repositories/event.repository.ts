import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Event } from '~/events/domain/event'
import { EventRepository } from '~/events/infrastructure/persistence/event.repository'
import { EventEntity } from '~/events/infrastructure/persistence/relational/entities/event.entity'
import { EventMapper } from '~/events/infrastructure/persistence/relational/mappers/event.mapper'
import { Repository } from 'typeorm'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class EventRelationalRepository implements EventRepository {
    constructor(
        @InjectRepository(EventEntity)
        private readonly eventRepository: Repository<EventEntity>,
    ) {}

    async create(data: Event): Promise<Event> {
        const persistenceModel = EventMapper.toPersistence(data)
        const newEntity = await this.eventRepository.save(this.eventRepository.create(persistenceModel))
        return EventMapper.toDomain(newEntity)
    }

    async findManyWithPagination({
        sortOptions,
        paginationOptions,
    }: {
        sortOptions?: any
        paginationOptions: IPaginationOptions
    }): Promise<Event[]> {
        const entities = await this.eventRepository.find({
            skip: (paginationOptions.page - 1) * paginationOptions.limit,
            take: paginationOptions.limit,
        })

        return entities.map((entity) => EventMapper.toDomain(entity))
    }

    async findById(id: Event['id']): Promise<NullableType<Event>> {
        const entity = await this.eventRepository.findOne({
            where: { id },
        })

        return entity ? EventMapper.toDomain(entity) : null
    }

    async update(id: Event['id'], payload: Partial<Event>): Promise<Event> {
        const entity = await this.eventRepository.findOne({
            where: { id },
        })

        if (!entity) {
            throw new Error('Event not found')
        }

        const updatedEntity = await this.eventRepository.save(
            this.eventRepository.create(
                EventMapper.toPersistence({
                    ...EventMapper.toDomain(entity),
                    ...payload,
                }),
            ),
        )

        return EventMapper.toDomain(updatedEntity)
    }

    async remove(id: Event['id']): Promise<void> {
        await this.eventRepository.delete(id)
    }
}
