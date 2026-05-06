import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column()
  user_id: string;

  @Column()
  title: string;

  @Column()
  body: string;

  @Column({ nullable: true })
  type: string;

  @Column({ default: 'unread' })
  status: string;

  @CreateDateColumn()
  created_at: Date;
}
