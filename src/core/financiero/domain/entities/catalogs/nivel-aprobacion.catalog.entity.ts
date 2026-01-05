import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Unique, Index } from 'typeorm';

@Entity('cat_niveles_aprobacion')
@Unique(['codigo'])
@Index(['activo'])
@Index(['idInstitucion'])
export class NivelAprobacionCatalogEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  idInstitucion: string;

  @Column('varchar', { length: 50 })
  codigo: string;

  @Column('varchar', { length: 100 })
  nombre: string;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  montoMinimo: number;

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  montoMaximo: number;

  @Column('varchar', { length: 500, nullable: true })
  descripcion: string;

  @Column('boolean', { default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}