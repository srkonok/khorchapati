import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('bills')
export class Bill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column()
  bill_type: string; // electricity, gas, wasa, internet, service_charge, rent_emi, school_fee, credit_card, car_insurance, tax_token, fitness, ips_service, solar_service, generator_service, other

  @Column()
  title: string;

  @Column('numeric')
  amount: number;

  @Column({ type: 'date' })
  due_date: Date;

  @Column({ type: 'date', nullable: true })
  paid_date: Date;

  @Column({ default: 'unpaid' }) // unpaid, paid, overdue
  status: string;

  @Column({ nullable: true })
  payment_method: string;

  @Column({ default: true })
  reminder_enabled: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
