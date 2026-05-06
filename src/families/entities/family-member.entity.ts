import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('family_members')
export class FamilyMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  family_id: string;

  @Index()
  @Column()
  user_id: string;

  @Column()
  role: string; // owner, spouse_manager, member, nrb_viewer

  @Column({ default: 'active' })
  status: string;

  @CreateDateColumn()
  created_at: Date;
}
