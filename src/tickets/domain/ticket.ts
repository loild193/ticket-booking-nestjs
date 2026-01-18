import { ApiProperty } from '@nestjs/swagger'
import { TicketStatusEnum } from '~/tickets/enums/ticket-status.enum'

export class Ticket {
    @ApiProperty({
        type: Number,
    })
    id: number

    @ApiProperty({
        type: Number,
    })
    eventId: number

    @ApiProperty({
        type: String,
    })
    name: string

    @ApiProperty({
        type: Number,
    })
    price: number

    @ApiProperty({
        enum: TicketStatusEnum,
    })
    status: TicketStatusEnum

    @ApiProperty({
        type: Date,
    })
    createdAt: Date

    @ApiProperty({
        type: Date,
    })
    updatedAt: Date
}
