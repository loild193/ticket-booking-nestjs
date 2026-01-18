import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TicketEntity } from '~/tickets/infrastructure/persistence/relational/entities/ticket.entity'
import { TicketRelationalRepository } from '~/tickets/infrastructure/persistence/relational/repositories/ticket.repository'
import { TicketRepository } from '~/tickets/infrastructure/persistence/ticket.repository'

@Module({
    imports: [TypeOrmModule.forFeature([TicketEntity])],
    providers: [
        {
            provide: TicketRepository,
            useClass: TicketRelationalRepository,
        },
    ],
    exports: [TicketRepository],
})
export class RelationalTicketPersistenceModule {}
