import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('staff')
export class Staff {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column()
  name: string;

  @Column()
  type: string; // maid, driver, cook, cleaner, guard, caretaker

  @Column({ nullable: true })
  mobile: string;

  @Column()
  salary_type: string; // monthly, daily

  @Column('numeric')
  base_salary: number;

  @Column({ type: 'date', nullable: true })
  joining_date: Date;

  @Column({ default: 'active' })
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
