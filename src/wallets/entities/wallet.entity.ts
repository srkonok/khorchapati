import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, DeleteDateColumn } from 'typeorm';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  family_id: string;

  @Column()
  name: string;

  @Column()
  type: string; // cash, bank, bkash, nagad, rocket, card

  @Column('numeric', { default: 0 })
  current_balance: number;

  @Column({ type: 'timestamp', nullable: true })
  last_confirmed_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}
