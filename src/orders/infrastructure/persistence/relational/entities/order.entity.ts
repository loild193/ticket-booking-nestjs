import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm'
import { Order } from '~/orders/domain/order'
import { OrderStatusEnum } from '~/orders/enums/order-status.enum'
import { TicketEntity } from '~/tickets/infrastructure/persistence/relational/entities/ticket.entity'
import { UserEntity } from '~/users/infrastructure/persistence/relational/entities/user.entity'
import { EntityRelationalHelper } from '~/utils/relational-entity-helper'

@Entity({
    name: 'order',
})
export class OrderEntity extends EntityRelationalHelper implements Order {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    @Index()
    userId: number

    @ManyToOne(() => UserEntity)
    @JoinColumn({ name: 'userId' })
    user: UserEntity

    @Column()
    @Index()
    ticketId: number

    @ManyToOne(() => TicketEntity)
    @JoinColumn({ name: 'ticketId' })
    ticket: TicketEntity

    @Column({
        type: 'enum',
        enum: OrderStatusEnum,
        default: OrderStatusEnum.Pending,
    })
    status: OrderStatusEnum

    @Column({ nullable: true })
    paymentIntentId?: string

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date
}
