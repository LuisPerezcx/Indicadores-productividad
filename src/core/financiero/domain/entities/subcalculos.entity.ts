import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('subcalculos_periodo')
@Index(['idInstitucion', 'año', 'mes'], { unique: true })
export class SubcalculosPeriodoEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    idInstitucion: string;

    @Column()
    año: number;

    @Column()
    mes: number; // 1-12

    @Column()
    numeroTotalEmpleados: number;

    @Column({ type: 'int', nullable: true })
    numeroDiasPromedioTrabajo: number | null;

    @Column()
    numeroTotalSociosClientes: number;

    @Column()
    numeroSociosClientesNuevosEnMes: number;

    @Column()
    numeroSociosClientesNuevosEnAño: number;

    @Column()
    numeroCreditosVigentes: number;

    @Column()
    numeroCreditosDesembolsadosEnMes: number;

    @Column()
    numeroCreditosDesembolsadosEnAño: number;

    @Column('decimal', { precision: 15, scale: 2 })
    montoCreditosDesembolsadoEnMes: number;

    @Column('decimal', { precision: 15, scale: 2 })
    montoCreditosDesembolsadoEnAño: number;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    fechaCreacion: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    fechaActualizacion: Date;
}