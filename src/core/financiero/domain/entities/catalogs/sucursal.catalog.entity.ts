import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Unique, Index } from 'typeorm';

@Entity('cat_sucursales')
@Unique(['codigo', 'idInstitucion'])
@Index(['activo'])
@Index(['idInstitucion'])
export class SucursalCatalogEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  idInstitucion: string;

  @Column('varchar', { length: 50 })
  codigo: string;

  @Column('varchar', { length: 150 })
  nombre: string;

  @Column('boolean', { default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}