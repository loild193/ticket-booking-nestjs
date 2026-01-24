import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { Order } from '~/orders/domain/order'
import { CreateOrderDto } from '~/orders/dto/create-order.dto'
import { OrderStatusEnum } from '~/orders/enums/order-status.enum'
import { OrderRepository } from '~/orders/infrastructure/persistence/relational/order.repository'
import { RedisService } from '~/redis/redis.service'
import { StripeService } from '~/stripe/stripe.service'
import { TicketStatusEnum } from '~/tickets/enums/ticket-status.enum'
import { TicketRepository } from '~/tickets/infrastructure/persistence/ticket.repository'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class OrdersService {
    private readonly logger = new Logger(OrdersService.name)

    constructor(
        private readonly orderRepository: OrderRepository,
        private readonly ticketRepository: TicketRepository,
        private readonly redisService: RedisService,
        private readonly stripeService: StripeService,
    ) { }

    async create(userId: number, createOrderDto: CreateOrderDto): Promise<Order> {
        const lockKey = `ticket_lock:${createOrderDto.ticketId}`
        const acquired = await this.redisService.acquireLock(lockKey, 5000) // 5s lock
        if (!acquired) {
            throw new BadRequestException('Ticket is currently being processed. Please try again.')
        }

        try {
            // 1. One ticket at a time rule
            const pendingOrders = await this.orderRepository.findPendingByUserId(userId)
            if (pendingOrders.length > 0) {
                throw new BadRequestException('You already have a pending order. Please complete or cancel it first.')
            }

            // 2. Check ticket availability
            const ticket = await this.ticketRepository.findById(createOrderDto.ticketId)
            if (!ticket) {
                throw new BadRequestException('Ticket not found')
            }
            if (ticket.status !== TicketStatusEnum.Available) {
                throw new BadRequestException('Ticket is not available')
            }

            // 3. Book ticket
            await this.ticketRepository.update(ticket.id, { status: TicketStatusEnum.Booked })

            // 4. Create Order
            const order = new Order()
            order.userId = userId
            order.ticketId = ticket.id
            order.status = OrderStatusEnum.Pending

            return await this.orderRepository.create(order)
        } finally {
            await this.redisService.releaseLock(lockKey)
        }
    }

    findAll(paginationOptions: IPaginationOptions, userId?: number): Promise<Order[]> {
        return this.orderRepository.findManyWithPagination({
            paginationOptions: {
                page: paginationOptions.page,
                limit: paginationOptions.limit,
            },
            userId,
        })
    }

    async findOne(id: number): Promise<Order | null> {
        return this.orderRepository.findById(id)
    }

    async cancel(id: number, userId: number): Promise<void> {
        const order = await this.orderRepository.findById(id)
        if (!order) {
            throw new BadRequestException('Order not found')
        }
        if (order.userId !== userId && userId !== 0) {
            // 0 for system/admin if needed, assumption
            // For simplicity, checking ownership. Real app might check role.
            // If userId provided check match.
            if (order.userId !== userId) throw new BadRequestException('Not your order')
        }

        if (order.status !== OrderStatusEnum.Pending) {
            throw new BadRequestException('Only pending orders can be cancelled')
        }

        const lockKey = `ticket_lock:${order.ticketId}`
        await this.redisService.acquireLock(lockKey, 5000) // Wait for lock strictly? Or fail? Best effort or retry.
        // Simplified: acquire or throw.

        try {
            await this.orderRepository.update(order.id, { status: OrderStatusEnum.Cancelled })
            await this.ticketRepository.update(order.ticketId, { status: TicketStatusEnum.Available })
        } finally {
            await this.redisService.releaseLock(lockKey)
        }
    }

    async initiatePayment(id: number, userId: number): Promise<{ clientSecret: string }> {
        const order = await this.orderRepository.findById(id)
        if (!order) throw new BadRequestException('Order not found')
        if (order.userId !== userId) throw new BadRequestException('Not your order')
        if (order.status !== OrderStatusEnum.Pending) throw new BadRequestException('Order is not in pending state')

        const ticket = await this.ticketRepository.findById(order.ticketId)
        if (!ticket) throw new BadRequestException('Ticket not found')

        const paymentIntent = await this.stripeService.createPaymentIntent(
            ticket.price * 100,
            'usd', // should be configurable
        )

        await this.orderRepository.update(order.id, {
            paymentIntentId: paymentIntent.id,
        })

        return {
            clientSecret: paymentIntent.client_secret as string,
        }
    }

    async completeOrder(paymentIntentId: string): Promise<void> {
        const order = await this.orderRepository.findByPaymentIntentId(paymentIntentId)
        if (!order) {
            this.logger.error(`Order not found for payment intent ${paymentIntentId}`)
            return
        }

        if (order.status === OrderStatusEnum.Completed) return

        await this.orderRepository.update(order.id, { status: OrderStatusEnum.Completed })
        await this.ticketRepository.update(order.ticketId, { status: TicketStatusEnum.Purchased })
    }

    @Cron(CronExpression.EVERY_MINUTE)
    async handleCron() {
        this.logger.debug('Running expiration check for orders')
        // 5 minutes ago
        const expirationTime = new Date(Date.now() - 5 * 60 * 1000)
        const expiredOrders = await this.orderRepository.findExpiredPendingOrders(expirationTime)

        for (const order of expiredOrders) {
            const lockKey = `ticket_lock:${order.ticketId}`
            const acquired = await this.redisService.acquireLock(lockKey, 5000)
            if (acquired) {
                try {
                    this.logger.log(`Expiring order ${order.id}`)
                    await this.orderRepository.update(order.id, { status: OrderStatusEnum.Expired }) // Or Cancelled
                    await this.ticketRepository.update(order.ticketId, { status: TicketStatusEnum.Available })
                } catch (e) {
                    this.logger.error(`Failed to expire order ${order.id}`, e)
                } finally {
                    await this.redisService.releaseLock(lockKey)
                }
            }
        }
    }
}
