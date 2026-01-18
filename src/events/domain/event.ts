import { ApiProperty } from '@nestjs/swagger';

export class Event {
    @ApiProperty({
        type: Number,
    })
    id: number;

    @ApiProperty({
        type: String,
    })
    name: string;

    @ApiProperty({
        type: String,
    })
    description: string;

    @ApiProperty({
        type: Date,
    })
    startAt: Date;

    @ApiProperty({
        type: Date,
    })
    endAt: Date;

    @ApiProperty({
        type: Date,
    })
    createdAt: Date;

    @ApiProperty({
        type: Date,
    })
    updatedAt: Date;
}
