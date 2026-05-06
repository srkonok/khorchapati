import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  family_id: string;

  @Column()
  user_id: string;

  @Column()
  type: string; // income, expense

  @Column('numeric')
  amount: number;

  @Index()
  @Column()
  category_id: string;

  @Column()
  payment_method: string;

  @Index()
  @Column()
  wallet_id: string;

  @Column({ nullable: true })
  linked_type: string; // general, car, staff, bill, home, school, medical, repair, social

  @Index()
  @Column({ nullable: true })
  linked_id: string;

  @Column({ nullable: true })
  note: string;

  @Index()
  @Column({ type: 'timestamp' })
  transaction_date: Date;

  @Column({ nullable: true })
  attachment_url: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}
