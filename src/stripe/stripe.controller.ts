import { BadRequestException, Controller, Headers, Post, Req } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { PaymentLog } from '~/stripe/infrastructure/persistence/relational/entities/payment-log.entity'
import { StripeService } from '~/stripe/stripe.service'
import { Repository } from 'typeorm'
import { OrdersService } from '~/orders/orders.service'

@Controller('stripe')
export class StripeController {
    constructor(
        private readonly stripeService: StripeService,
        private readonly ordersService: OrdersService,
        @InjectRepository(PaymentLog)
        private readonly paymentLogRepository: Repository<PaymentLog>,
    ) {}

    @Post('webhook')
    async webhook(@Headers('stripe-signature') signature: string, @Req() request: any) {
        if (!signature) {
            throw new BadRequestException('Missing stripe-signature header')
        }

        const event = this.stripeService.constructEventFromPayload(signature, request.rawBody)

        await this.paymentLogRepository.save(
            this.paymentLogRepository.create({
                eventMetadata: event,
                status: 'received',
            }),
        )

        if (event.type === 'payment_intent.succeeded') {
            const paymentIntent = event.data.object as any
            await this.ordersService.completeOrder(paymentIntent.id)
        }
    }
}
