import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Ticket } from '~/tickets/domain/ticket'
import { TicketEntity } from '~/tickets/infrastructure/persistence/relational/entities/ticket.entity'
import { TicketMapper } from '~/tickets/infrastructure/persistence/relational/mappers/ticket.mapper'
import { TicketRepository } from '~/tickets/infrastructure/persistence/ticket.repository'
import { Repository } from 'typeorm'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class TicketRelationalRepository implements TicketRepository {
    constructor(
        @InjectRepository(TicketEntity)
        private readonly ticketRepository: Repository<TicketEntity>,
    ) {}

    async create(data: Ticket): Promise<Ticket> {
        const persistenceModel = TicketMapper.toPersistence(data)
        const newEntity = await this.ticketRepository.save(this.ticketRepository.create(persistenceModel))
        return TicketMapper.toDomain(newEntity)
    }

    async findManyWithPagination({
        sortOptions,
        paginationOptions,
    }: {
        sortOptions?: any
        paginationOptions: IPaginationOptions
    }): Promise<Ticket[]> {
        const entities = await this.ticketRepository.find({
            skip: (paginationOptions.page - 1) * paginationOptions.limit,
            take: paginationOptions.limit,
        })

        return entities.map((entity) => TicketMapper.toDomain(entity))
    }

    async findById(id: Ticket['id']): Promise<NullableType<Ticket>> {
        const entity = await this.ticketRepository.findOne({
            where: { id },
        })

        return entity ? TicketMapper.toDomain(entity) : null
    }

    async update(id: Ticket['id'], payload: Partial<Ticket>): Promise<Ticket> {
        const entity = await this.ticketRepository.findOne({
            where: { id },
        })

        if (!entity) {
            throw new Error('Ticket not found')
        }

        const updatedEntity = await this.ticketRepository.save(
            this.ticketRepository.create(
                TicketMapper.toPersistence({
                    ...TicketMapper.toDomain(entity),
                    ...payload,
                }),
            ),
        )

        return TicketMapper.toDomain(updatedEntity)
    }

    async remove(id: Ticket['id']): Promise<void> {
        await this.ticketRepository.delete(id)
    }
}
