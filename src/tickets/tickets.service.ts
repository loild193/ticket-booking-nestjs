import { Injectable } from '@nestjs/common'
import { Ticket } from '~/tickets/domain/ticket'
import { CreateTicketDto } from '~/tickets/dto/create-ticket.dto'
import { TicketStatusEnum } from '~/tickets/enums/ticket-status.enum'
import { TicketRepository } from '~/tickets/infrastructure/persistence/ticket.repository'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class TicketsService {
    constructor(private readonly ticketRepository: TicketRepository) {}

    create(createTicketDto: CreateTicketDto): Promise<Ticket> {
        const ticket = new Ticket()
        ticket.eventId = createTicketDto.eventId
        ticket.name = createTicketDto.name
        ticket.price = createTicketDto.price
        ticket.status = TicketStatusEnum.Available
        return this.ticketRepository.create(ticket)
    }

    findAll(paginationOptions: IPaginationOptions): Promise<Ticket[]> {
        return this.ticketRepository.findManyWithPagination({
            paginationOptions: {
                page: paginationOptions.page,
                limit: paginationOptions.limit,
            },
        })
    }

    findOne(id: number): Promise<Ticket | null> {
        return this.ticketRepository.findById(id)
    }

    update(id: number, updateTicketDto: Partial<CreateTicketDto>): Promise<Ticket> {
        const payload: Partial<Ticket> = {}
        if (updateTicketDto.name) payload.name = updateTicketDto.name
        if (updateTicketDto.price) payload.price = updateTicketDto.price

        // Status update is usually handled by business logic (orders), but Admin might need force update
        // We will leave status out of generic update for now or add it via separate DTO/method if needed.

        return this.ticketRepository.update(id, payload)
    }

    remove(id: number): Promise<void> {
        return this.ticketRepository.remove(id)
    }
}
