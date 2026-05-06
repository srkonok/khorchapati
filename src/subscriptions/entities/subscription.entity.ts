import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column({ default: 'free' }) // free, launch_pack, family_basic, family_yearly, family_plus
  plan: string;

  @Column({ default: 'active' }) // active, expired, cancelled
  status: string;

  @Column({ type: 'date', nullable: true })
  started_at: Date;

  @Column({ type: 'date', nullable: true })
  expires_at: Date;

  @Column('numeric', { default: 0 })
  price_bdt: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
