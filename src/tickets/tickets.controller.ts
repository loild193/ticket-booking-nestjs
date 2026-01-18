import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Ticket } from '~/tickets/domain/ticket'
import { CreateTicketDto } from '~/tickets/dto/create-ticket.dto'
import { TicketsService } from '~/tickets/tickets.service'
import { Roles } from '~/roles/roles.decorator'
import { RoleEnum } from '~/roles/roles.enum'
import { RolesGuard } from '~/roles/roles.guard'
import { InfinityPaginationResponseDto } from '~/utils/dto/infinity-pagination-response.dto'
import { infinityPagination } from '~/utils/infinity-pagination'

@ApiTags('Tickets')
@Controller({
    path: 'tickets',
    version: '1',
})
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) {}

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createTicketDto: CreateTicketDto): Promise<Ticket> {
        return this.ticketsService.create(createTicketDto)
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
    ): Promise<InfinityPaginationResponseDto<Ticket>> {
        if (limit > 50) {
            limit = 50
        }

        return infinityPagination(
            await this.ticketsService.findAll({
                page,
                limit,
            }),
            { page, limit },
        )
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    findOne(@Param('id') id: number): Promise<Ticket | null> {
        return this.ticketsService.findOne(id)
    }

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Put(':id')
    @HttpCode(HttpStatus.OK)
    update(@Param('id') id: number, @Body() updateTicketDto: Partial<CreateTicketDto>): Promise<Ticket> {
        return this.ticketsService.update(id, updateTicketDto)
    }

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: number): Promise<void> {
        return this.ticketsService.remove(id)
    }
}
