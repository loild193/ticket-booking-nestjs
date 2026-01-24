import { ApiProperty } from '@nestjs/swagger'
import { OrderStatusEnum } from '~/orders/enums/order-status.enum'

export class Order {
    @ApiProperty({
        type: Number,
    })
    id: number

    @ApiProperty({
        type: Number,
    })
    userId: number

    @ApiProperty({
        type: Number,
    })
    ticketId: number

    @ApiProperty({
        enum: OrderStatusEnum,
    })
    status: OrderStatusEnum

    @ApiProperty({
        type: String,
        required: false,
    })
    paymentIntentId?: string

    @ApiProperty({
        type: Date,
    })
    createdAt: Date

    @ApiProperty({
        type: Date,
    })
    updatedAt: Date
}
