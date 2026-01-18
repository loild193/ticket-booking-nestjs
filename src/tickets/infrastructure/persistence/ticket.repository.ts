import { Ticket } from '~/tickets/domain/ticket'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

export abstract class TicketRepository {
    abstract findManyWithPagination({
        sortOptions,
        paginationOptions,
    }: {
        sortOptions?: any
        paginationOptions: IPaginationOptions
    }): Promise<Ticket[]>

    abstract findById(id: Ticket['id']): Promise<NullableType<Ticket>>

    abstract update(id: Ticket['id'], payload: Partial<Ticket>): Promise<Ticket>

    abstract remove(id: Ticket['id']): Promise<void>

    abstract create(data: Ticket): Promise<Ticket>
}
