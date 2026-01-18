import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { OrderEntity } from '~/orders/infrastructure/persistence/relational/entities/order.entity'
import { OrderRepository } from '~/orders/infrastructure/persistence/relational/order.repository'
import { OrderRelationalRepository } from '~/orders/infrastructure/persistence/relational/repositories/order.repository'

@Module({
    imports: [TypeOrmModule.forFeature([OrderEntity])],
    providers: [
        {
            provide: OrderRepository,
            useClass: OrderRelationalRepository,
        },
    ],
    exports: [OrderRepository],
})
export class RelationalOrderPersistenceModule {}
