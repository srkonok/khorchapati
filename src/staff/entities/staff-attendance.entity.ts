import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('staff_attendance')
export class StaffAttendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  staff_id: string;

  @Column()
  family_id: string;

  @Column({ type: 'date' })
  attendance_date: Date;

  @Column()
  status: string; // present, absent, half_day, late

  @Column({ type: 'time', nullable: true })
  check_in_time: string;

  @Column({ type: 'time', nullable: true })
  check_out_time: string;

  @Column({ nullable: true })
  note: string;

  @CreateDateColumn()
  created_at: Date;
}
