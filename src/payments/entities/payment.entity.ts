import { User } from '../../users/entities/user.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  subscriptionId!: string;

  @ManyToOne(() => Subscription, (sub) => sub.payments)
  subscription!: Subscription;

  @Column('decimal', { precision: 10, scale: 2 })
  amount!: number;

  @Column()
  paymentDate!: Date;

  @Column()
  userId!: string;

  @ManyToOne(() => User, (user) => user.payments)
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt?: Date;
}
