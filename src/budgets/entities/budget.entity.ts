import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('budgets')
@Index(['family_id', 'year', 'month'])
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  family_id: string;

  @Index()
  @Column()
  category_id: string;

  @Column()
  month: number;

  @Column()
  year: number;

  @Column('numeric')
  limit_amount: number;

  @Column('numeric', { default: 0 })
  used_amount: number;

  @Column({ default: 80 })
  warning_threshold: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
