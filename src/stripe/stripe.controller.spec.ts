import { Test, TestingModule } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { PaymentLog } from '~/stripe/infrastructure/persistence/relational/entities/payment-log.entity'
import { StripeController } from '~/stripe/stripe.controller'
import { StripeService } from '~/stripe/stripe.service'
import { OrdersService } from '~/orders/orders.service'

describe('StripeController', () => {
    let controller: StripeController
    let stripeService: Partial<StripeService>
    let ordersService: Partial<OrdersService>
    let paymentLogRepository: any

    beforeEach(async () => {
        stripeService = {
            constructEventFromPayload: jest.fn().mockReturnValue({
                type: 'payment_intent.succeeded',
                data: {
                    object: {
                        id: 'pi_123',
                    },
                },
            }),
        }

        ordersService = {
            completeOrder: jest.fn(),
        }

        paymentLogRepository = {
            create: jest.fn().mockImplementation((dto) => dto),
            save: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            controllers: [StripeController],
            providers: [
                {
                    provide: StripeService,
                    useValue: stripeService,
                },
                {
                    provide: OrdersService,
                    useValue: ordersService,
                },
                {
                    provide: getRepositoryToken(PaymentLog),
                    useValue: paymentLogRepository,
                },
            ],
        }).compile()

        controller = module.get<StripeController>(StripeController)
    })

    it('should be defined', () => {
        expect(controller).toBeDefined()
    })

    it('should handle webhook', async () => {
        const signature = 'sig'
        const request = { rawBody: Buffer.from('payload') }

        await controller.webhook(signature, request)

        expect(stripeService.constructEventFromPayload).toHaveBeenCalledWith(signature, request.rawBody)
        expect(paymentLogRepository.save).toHaveBeenCalled()
        expect(ordersService.completeOrder).toHaveBeenCalledWith('pi_123')
    })
})
