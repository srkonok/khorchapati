import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('staff_salary')
export class StaffSalary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  staff_id: string;

  @Column()
  family_id: string;

  @Column()
  month: number;

  @Column()
  year: number;

  @Column('numeric')
  base_salary: number;

  @Column('numeric', { default: 0 })
  advance_paid: number;

  @Column('numeric', { default: 0 })
  bonus: number;

  @Column('numeric', { default: 0 })
  deduction: number;

  @Column('numeric', { default: 0 })
  overtime: number;

  @Column('numeric')
  final_payable: number;

  @Column({ default: 'unpaid' }) // unpaid, partial, paid
  paid_status: string;

  @Column({ type: 'date', nullable: true })
  paid_date: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
