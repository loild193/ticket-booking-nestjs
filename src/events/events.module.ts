import { Module } from '@nestjs/common'
import { EventsController } from '~/events/events.controller'
import { EventsService } from '~/events/events.service'
import { RelationalEventPersistenceModule } from '~/events/infrastructure/persistence/relational/relational-persistence.module'

// <database-block>
const infrastructurePersistenceModule = RelationalEventPersistenceModule
// </database-block>

@Module({
    imports: [infrastructurePersistenceModule, RelationalEventPersistenceModule],
    controllers: [EventsController],
    providers: [EventsService],
    exports: [EventsService, infrastructurePersistenceModule],
})
export class EventsModule {}
