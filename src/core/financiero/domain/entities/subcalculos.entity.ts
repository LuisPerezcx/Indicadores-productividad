import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('subcalculos_periodo')
@Index(['idInstitucion', 'anio', 'mes'], { unique: true })
export class SubcalculosPeriodoEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    idInstitucion: string;

    @Column()
    anio: number;

    @Column()
    mes: number; // 1-12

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