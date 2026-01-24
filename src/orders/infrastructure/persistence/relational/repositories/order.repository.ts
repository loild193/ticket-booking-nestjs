import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { LessThan, Repository } from 'typeorm'
import { Order } from '~/orders/domain/order'
import { OrderStatusEnum } from '~/orders/enums/order-status.enum'
import { OrderEntity } from '~/orders/infrastructure/persistence/relational/entities/order.entity'
import { OrderMapper } from '~/orders/infrastructure/persistence/relational/mappers/order.mapper'
import { OrderRepository } from '~/orders/infrastructure/persistence/relational/order.repository'
import { NullableType } from '~/utils/types/nullable.type'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class OrderRelationalRepository implements OrderRepository {
    constructor(
        @InjectRepository(OrderEntity)
        private readonly orderRepository: Repository<OrderEntity>,
    ) { }

    async create(data: Order): Promise<Order> {
        const persistenceModel = OrderMapper.toPersistence(data)
        const newEntity = await this.orderRepository.save(this.orderRepository.create(persistenceModel))
        return OrderMapper.toDomain(newEntity)
    }

    async findManyWithPagination({
        paginationOptions,
        userId,
    }: {
        paginationOptions: IPaginationOptions
        userId?: number
    }): Promise<Order[]> {
        const where: any = {}
        if (userId) {
            where.userId = userId
        }

        const entities = await this.orderRepository.find({
            skip: (paginationOptions.page - 1) * paginationOptions.limit,
            take: paginationOptions.limit,
            where,
            order: {
                createdAt: 'DESC',
            },
        })

        return entities.map((entity) => OrderMapper.toDomain(entity))
    }

    async findById(id: Order['id']): Promise<NullableType<Order>> {
        const entity = await this.orderRepository.findOne({
            where: { id },
        })

        return entity ? OrderMapper.toDomain(entity) : null
    }

    async findPendingByUserId(userId: number): Promise<Order[]> {
        const entities = await this.orderRepository.find({
            where: {
                userId,
                status: OrderStatusEnum.Pending,
            },
        })
        return entities.map((entity) => OrderMapper.toDomain(entity))
    }

    async update(id: Order['id'], payload: Partial<Order>): Promise<Order> {
        const entity = await this.orderRepository.findOne({
            where: { id },
        })

        if (!entity) {
            throw new Error('Order not found')
        }

        const updatedEntity = await this.orderRepository.save(
            this.orderRepository.create(
                OrderMapper.toPersistence({
                    ...OrderMapper.toDomain(entity),
                    ...payload,
                }),
            ),
        )

        return OrderMapper.toDomain(updatedEntity)
    }

    async findExpiredPendingOrders(expirationDate: Date): Promise<Order[]> {
        const entities = await this.orderRepository.find({
            where: {
                status: OrderStatusEnum.Pending,
                createdAt: LessThan(expirationDate),
            },
        })
        return entities.map((entity) => OrderMapper.toDomain(entity))
    }

    async findByPaymentIntentId(paymentIntentId: string): Promise<NullableType<Order>> {
        const entity = await this.orderRepository.findOne({
            where: {
                paymentIntentId,
            },
        })

        return entity ? OrderMapper.toDomain(entity) : null
    }
}
