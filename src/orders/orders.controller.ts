import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Request, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Order } from '~/orders/domain/order'
import { CreateOrderDto } from '~/orders/dto/create-order.dto'
import { OrdersService } from '~/orders/orders.service'
import { InfinityPaginationResponseDto } from '~/utils/dto/infinity-pagination-response.dto'
import { infinityPagination } from '~/utils/infinity-pagination'

@ApiTags('Orders')
@Controller({
    path: 'orders',
    version: '1',
})
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Request() request, @Body() createOrderDto: CreateOrderDto): Promise<Order> {
        return this.ordersService.create(request.user.id, createOrderDto)
    }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(
        @Request() request,
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
    ): Promise<InfinityPaginationResponseDto<Order>> {
        if (limit > 50) {
            limit = 50
        }

        return infinityPagination(
            await this.ordersService.findAll(
                {
                    page,
                    limit,
                },
                request.user.id,
            ),
            { page, limit },
        )
    }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Get(':id')
    @HttpCode(HttpStatus.OK)
    findOne(@Param('id') id: number): Promise<Order | null> {
        return this.ordersService.findOne(id)
    }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Post(':id/cancel')
    @HttpCode(HttpStatus.NO_CONTENT)
    async cancel(@Request() request, @Param('id') id: number): Promise<void> {
        return this.ordersService.cancel(id, request.user.id)
    }

    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'))
    @Post(':id/purchase')
    @HttpCode(HttpStatus.OK)
    async purchase(@Request() request, @Param('id') id: number): Promise<{ clientSecret: string }> {
        return this.ordersService.initiatePayment(id, request.user.id)
    }
}
