import { Global, Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { PaymentLog } from '~/stripe/infrastructure/persistence/relational/entities/payment-log.entity'
import { StripeService } from '~/stripe/stripe.service'

import { OrdersModule } from '~/orders/orders.module'
import { StripeController } from '~/stripe/stripe.controller'

@Global()
@Module({
    imports: [ConfigModule, TypeOrmModule.forFeature([PaymentLog]), OrdersModule],
    controllers: [StripeController],
    providers: [StripeService],
    exports: [StripeService],
})
export class StripeModule { }
