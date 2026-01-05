import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, Index, Unique } from 'typeorm';
import { ICartera } from '../datasource/cartera.interface';

@Entity('cartera')
//@Unique('UQ_cartera_claveSocio_idCredito', ['claveSocio', 'idCredito'])
@Index(['idCredito', 'idInstitucion']) 
@Index(['claveSocio'])
@Index(['sucursal', 'zona'])
@Index(['tipoCredito', 'producto'])
@Index(['estatusCredito', 'fechaOtorgamiento'])
export class CarteraEntity implements ICartera {
  @PrimaryColumn('uuid')
  id: string;

  @Column()
  idInstitucion: string;

  @Column()
  claveSocio: string;

  @Column()
  nombreSocio: string;

  @Column()
  genero: string; // Catálogo

  @Column('varchar')
  idCredito: string;

  @Column()
  sucursal: string; // Catálogo

  @Column()
  zona: string; // Catálogo

  @Column()
  tipoCredito: string; // Catálogo

  @Column()
  producto: string; // Catálogo

  @Column('boolean', { default: false })
  deshabilitado: boolean;

  @Column()
  oficialCredito: string; // Catálogo

  @Column()
  garantia: string; // Catálogo

  @Column({ nullable: true })
  sector: string; // Catálogo

  @Column('decimal', { precision: 15, scale: 2 })
  montoOtorgado: number;

  @Column('date')
  fechaOtorgamiento: Date;

  @Column()
  plazoCredito: number;

  @Column()
  frecuenciaPago: number;

  @Column({ nullable: true })
  ciclo: number;

  @Column()
  numeroCuotas: number;

  @Column('decimal', { precision: 15, scale: 2 })
  cuota: number;

  @Column('decimal', { precision: 15, scale: 2 })
  vGarantia: number;

  @Column({ nullable: true })
  categoriaMorosidad: string; // Catálogo

  @Column()
  estatusCredito: string; // Catálogo

  @Column('decimal', { precision: 15, scale: 2 })
  saldoActual: number;

  @Column('decimal', { precision: 15, scale: 2 })
  saldoIntereses: number;

  @Column()
  diasMora: number;

  @Column({ nullable: true })
  nivelAprobacion: string; // Catálogo

  @Column('decimal', { precision: 15, scale: 2, nullable: true })
  provisionesConstituidas: number;

  @Column()
  vinculados: string; // Catálogo??

  @Column({ nullable: true })
  metodologia: string; // Catálogo

  @Column({ nullable: true })
  edad: number;

  @Column({ nullable: true })
  fuentesPago: string; // Catálogo??

  @Column('date', { nullable: true })
  fechaVencimiento: Date;

  @Column({ nullable: true })
  tipoInteres: string;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  tasaInteres: number;

  @Column({ nullable: true })
  municipio: string; // Catálogo

  @Column({ nullable: true })
  departamento: string; // Catálogo

  @Column({ nullable: true })
  profesion: string;

  @Column({ nullable: true })
  ocupacion: string;

  @Column({ nullable: true })
  dpi: string;

  @Column({ nullable: true })
  etnia: string;

  @Column({ nullable: true })
  estadoCivil: string;

  @Column({ nullable: true })
  nivelEducativo: string;

  @Column({ nullable: true })
  tipoVivienda: string;

  @Column({ nullable: true })
  frecuenciaIntereses: string;

  @Column({ nullable: true })
  mesCorte: number;
  
  @Column({ nullable: true })
  anioCorte: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}