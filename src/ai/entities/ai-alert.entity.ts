import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('ai_alerts')
export class AiAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column()
  type: string; // budget, fuel, staff, bill, cashflow, storage, general

  @Column()
  severity: string; // low, medium, high

  @Column()
  title_en: string;

  @Column()
  title_bn: string;

  @Column()
  message_en: string;

  @Column()
  message_bn: string;

  @Column({ nullable: true, type: 'varchar' })
  linked_type: string | null;

  @Column({ nullable: true, type: 'varchar' })
  linked_id: string | null;

  @Column({ default: 'new' }) // new, read, resolved
  status: string;

  @CreateDateColumn()
  created_at: Date;
}
