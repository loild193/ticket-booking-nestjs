import { Module } from '@nestjs/common'
import { RelationalTicketPersistenceModule } from '~/tickets/infrastructure/persistence/relational/relational-persistence.module'
import { TicketsController } from '~/tickets/tickets.controller'
import { TicketsService } from '~/tickets/tickets.service'

// <database-block>
const infrastructurePersistenceModule = RelationalTicketPersistenceModule
// </database-block>

@Module({
    imports: [infrastructurePersistenceModule],
    controllers: [TicketsController],
    providers: [TicketsService],
    exports: [TicketsService, infrastructurePersistenceModule],
})
export class TicketsModule {}
