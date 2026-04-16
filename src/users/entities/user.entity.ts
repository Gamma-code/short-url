import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class User {
  // ID autoincremental
  @PrimaryGeneratedColumn()
  id!: number;

  // Email único
  @Column({ type: 'varchar', unique: true })
  email!: string;

  // Contraseña encriptada 
  @Column({ type: 'varchar' })
  password!: string;

  // Usuario verificado o no
  @Column({ type: 'boolean', default: false })
  isVerified!: boolean;

  // Código de verificación (nullable)
  @Column({ type: 'varchar', nullable: true })
  verificationCode!: string | null;

  // Fecha de creación automática
  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;
}