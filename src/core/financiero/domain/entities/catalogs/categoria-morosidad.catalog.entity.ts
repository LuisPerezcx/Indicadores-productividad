import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Unique, Index } from 'typeorm';

@Entity('cat_categorias_morosidad')
@Unique(['codigo'])
@Index(['activo'])
@Index(['idInstitucion'])
export class CategoriaMorosidadCatalogEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  idInstitucion: string;

  @Column('varchar', { length: 50 })
  codigo: string;

  @Column('varchar', { length: 100 })
  nombre: string;

  @Column('integer', { nullable: true })
  diasMinimo: number;

  @Column('integer', { nullable: true })
  diasMaximo: number;

  @Column('varchar', { length: 500, nullable: true })
  descripcion: string;

  @Column('boolean', { default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}