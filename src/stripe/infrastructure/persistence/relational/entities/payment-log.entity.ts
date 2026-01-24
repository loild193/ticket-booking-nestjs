import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { EntityRelationalHelper } from '~/utils/relational-entity-helper';

@Entity({ name: 'payment_log' })
export class PaymentLog extends EntityRelationalHelper {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'jsonb', nullable: true })
    eventMetadata: any;

    @Column()
    status: string;

    @CreateDateColumn()
    createdAt: Date;
}
