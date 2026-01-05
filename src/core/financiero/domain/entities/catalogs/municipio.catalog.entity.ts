import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Unique, Index } from 'typeorm';

@Entity('cat_municipios')
@Unique(['codigo'])
@Index(['activo'])
@Index(['departamento'])
@Index(['idInstitucion'])
export class MunicipioCatalogEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  idInstitucion: string;

  @Column('varchar', { length: 50 })
  codigo: string;

  @Column('varchar', { length: 100 })
  nombre: string;

  @Column('varchar', { length: 50 })
  departamento: string; // FK a cat_departamentos.codigo

  @Column('boolean', { default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}