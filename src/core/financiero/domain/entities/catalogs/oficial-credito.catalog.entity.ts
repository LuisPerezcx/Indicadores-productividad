import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Unique, Index } from 'typeorm';

@Entity('cat_oficiales_credito')
@Unique(['codigo'])
@Index(['activo'])
@Index(['sucursal'])
@Index(['idInstitucion'])
export class OficialCreditoCatalogEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  idInstitucion: string;  

  @Column('varchar', { length: 50 })
  codigo: string;

  @Column('varchar', { length: 150 })
  nombre: string;

  @Column('varchar', { length: 100, nullable: true })
  sucursal: string; // Asignado a una sucursal

  @Column('boolean', { default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}