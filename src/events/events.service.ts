import { Injectable } from '@nestjs/common'
import { Event } from '~/events/domain/event'
import { CreateEventDto } from '~/events/dto/create-event.dto'
import { EventRepository } from '~/events/infrastructure/persistence/event.repository'
import { IPaginationOptions } from '~/utils/types/pagination-options'

@Injectable()
export class EventsService {
    constructor(private readonly eventRepository: EventRepository) {}

    create(createEventDto: CreateEventDto): Promise<Event> {
        const event = new Event()
        event.name = createEventDto.name
        event.description = createEventDto.description
        event.startAt = new Date(createEventDto.startAt)
        event.endAt = new Date(createEventDto.endAt)
        return this.eventRepository.create(event)
    }

    findAll(paginationOptions: IPaginationOptions): Promise<Event[]> {
        return this.eventRepository.findManyWithPagination({
            paginationOptions: {
                page: paginationOptions.page,
                limit: paginationOptions.limit,
            },
        })
    }

    findOne(id: number): Promise<Event | null> {
        return this.eventRepository.findById(id)
    }

    update(id: number, updateEventDto: Partial<CreateEventDto>): Promise<Event> {
        // In a real app we might map DTO to partial Event better
        const payload: Partial<Event> = {}
        if (updateEventDto.name) payload.name = updateEventDto.name
        if (updateEventDto.description) payload.description = updateEventDto.description
        if (updateEventDto.startAt) payload.startAt = new Date(updateEventDto.startAt)
        if (updateEventDto.endAt) payload.endAt = new Date(updateEventDto.endAt)

        return this.eventRepository.update(id, payload)
    }

    remove(id: number): Promise<void> {
        return this.eventRepository.remove(id)
    }
}
