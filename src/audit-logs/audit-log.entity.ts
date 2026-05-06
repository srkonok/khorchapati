import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('audit_logs')
@Index(['entity_type', 'entity_id'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  family_id: string;

  @Index()
  @Column()
  user_id: string;

  @Column()
  action: string;

  @Index()
  @Column()
  entity_type: string;

  @Index()
  @Column()
  entity_id: string;

  @Column('jsonb', { nullable: true })
  old_value_json: any;

  @Column('jsonb', { nullable: true })
  new_value_json: any;

  @CreateDateColumn()
  created_at: Date;
}
