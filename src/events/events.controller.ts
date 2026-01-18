import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { Event } from '~/events/domain/event'
import { CreateEventDto } from '~/events/dto/create-event.dto'
import { EventsService } from '~/events/events.service'
import { Roles } from '~/roles/roles.decorator'
import { RoleEnum } from '~/roles/roles.enum'
import { RolesGuard } from '~/roles/roles.guard'
import { InfinityPaginationResponseDto } from '~/utils/dto/infinity-pagination-response.dto'
import { infinityPagination } from '~/utils/infinity-pagination'

@ApiTags('Events')
@Controller({
    path: 'events',
    version: '1',
})
export class EventsController {
    constructor(private readonly eventsService: EventsService) {}

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createEventDto: CreateEventDto): Promise<Event> {
        return this.eventsService.create(createEventDto)
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    async findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
    ): Promise<InfinityPaginationResponseDto<Event>> {
        if (limit > 50) {
            limit = 50
        }

        return infinityPagination(
            await this.eventsService.findAll({
                page,
                limit,
            }),
            { page, limit },
        )
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    findOne(@Param('id') id: number): Promise<Event | null> {
        return this.eventsService.findOne(id)
    }

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Put(':id')
    @HttpCode(HttpStatus.OK)
    update(@Param('id') id: number, @Body() updateEventDto: Partial<CreateEventDto>): Promise<Event> {
        return this.eventsService.update(id, updateEventDto)
    }

    @ApiBearerAuth()
    @Roles(RoleEnum.admin)
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: number): Promise<void> {
        return this.eventsService.remove(id)
    }
}
