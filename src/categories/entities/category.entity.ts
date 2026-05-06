import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index, DeleteDateColumn } from 'typeorm';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name_en: string;

  @Column()
  name_bn: string;

  @Column()
  type: string; // income, expense

  @Column({ nullable: true })
  icon: string;

  @Index()
  @Column({ default: true })
  is_system: boolean;

  @CreateDateColumn()
  created_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}
