import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EventRepository } from '~/events/infrastructure/persistence/event.repository'
import { EventEntity } from '~/events/infrastructure/persistence/relational/entities/event.entity'
import { EventRelationalRepository } from '~/events/infrastructure/persistence/relational/repositories/event.repository'

@Module({
    imports: [TypeOrmModule.forFeature([EventEntity])],
    providers: [
        {
            provide: EventRepository,
            useClass: EventRelationalRepository,
        },
    ],
    exports: [EventRepository],
})
export class RelationalEventPersistenceModule {}
