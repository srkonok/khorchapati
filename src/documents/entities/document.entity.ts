import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  family_id: string;

  @Column({ nullable: true })
  linked_type: string;

  @Column({ nullable: true })
  linked_id: string;

  @Column()
  document_type: string;

  @Column()
  file_name: string;

  @Column()
  file_url: string;

  @Column('numeric')
  file_size_bytes: number;

  @Column({ type: 'date', nullable: true })
  expiry_date: Date;

  @CreateDateColumn()
  created_at: Date;
}
