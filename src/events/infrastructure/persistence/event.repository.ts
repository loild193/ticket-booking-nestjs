import { Event } from '~/events/domain/event'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

export abstract class EventRepository {
    abstract findById(id: Event['id']): Promise<NullableType<Event>>

    abstract findManyWithPagination({
        sortOptions,
        paginationOptions,
    }: {
        sortOptions?: any
        paginationOptions: IPaginationOptions
    }): Promise<Event[]>

    abstract create(data: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Event>

    abstract update(id: Event['id'], payload: Partial<Event>): Promise<Event>

    abstract remove(id: Event['id']): Promise<void>
}
