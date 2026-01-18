import { EventEntity } from '~/events/infrastructure/persistence/relational/entities/event.entity'
import { Ticket } from '~/tickets/domain/ticket'
import { TicketStatusEnum } from '~/tickets/enums/ticket-status.enum'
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
import { EntityRelationalHelper } from '~/utils/relational-entity-helper'

@Entity({
    name: 'ticket',
})
export class TicketEntity extends EntityRelationalHelper implements Ticket {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    @Index()
    eventId: number

    @ManyToOne(() => EventEntity)
    @JoinColumn({ name: 'eventId' })
    event: EventEntity

    @Column()
    name: string

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
        transformer: {
            to: (value) => value,
            from: (value) => parseFloat(value),
        },
    })
    price: number

    @Column({
        type: 'enum',
        enum: TicketStatusEnum,
        default: TicketStatusEnum.Available,
    })
    @Index()
    status: TicketStatusEnum

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date
}
