import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('fuel_logs')
export class FuelLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column()
  car_id: string;

  @Column({ nullable: true })
  driver_staff_id: string;

  @Column({ type: 'date' })
  fuel_date: Date;

  @Column('numeric')
  amount_bdt: number;

  @Column('numeric', { nullable: true })
  litres: number;

  @Column('numeric', { nullable: true })
  odometer: number;

  @Column({ nullable: true })
  fuel_station: string;

  @Column({ nullable: true })
  receipt_url: string;

  @Column({ default: 'normal' }) // normal, warning, suspicious
  ai_flag: string;

  @CreateDateColumn()
  created_at: Date;
}
