import { Module } from '@nestjs/common'
import { RelationalOrderPersistenceModule } from '~/orders/infrastructure/persistence/relational/relational-persistence.module'
import { OrdersController } from '~/orders/orders.controller'
import { OrdersService } from '~/orders/orders.service'
import { TicketsModule } from '~/tickets/tickets.module'

// <database-block>
const infrastructurePersistenceModule = RelationalOrderPersistenceModule
// </database-block>

@Module({
    imports: [infrastructurePersistenceModule, TicketsModule],
    controllers: [OrdersController],
    providers: [OrdersService],
    exports: [OrdersService, infrastructurePersistenceModule],
})
export class OrdersModule {}
