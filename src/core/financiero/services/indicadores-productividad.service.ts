import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CarteraEntity } from '../domain/entities/cartera.entity';
import { SubcalculosPeriodoEntity } from '../domain/entities/subcalculos.entity';

interface PeriodoInput {
    mes: number; // 1-12
    año: number;
    numeroTotalEmpleados: number;
    numeroDiasPromedioTrabajo?: number;
}

interface ParametrosCalculoSubcalculos {
    idInstitucion: string;
    periodos: PeriodoInput[];
}

interface SubcalculosCalculados {
    periodo: string;
    mes: number;
    año: number;
    numeroTotalEmpleados: number;
    numeroDiasPromedioTrabajo: number | null;
    numeroTotalSociosClientes: number;
    numeroSociosClientesNuevosEnMes: number;
    numeroSociosClientesNuevosEnAño: number;
    numeroCreditosVigentes: number;
    numeroCreditosDesembolsadosEnMes: number;
    numeroCreditosDesembolsadosEnAño: number;
    montoCreditosDesembolsadoEnMes: number;
    montoCreditosDesembolsadoEnAño: number;
}

@Injectable()
export class IndicadoresProductividadService {
    private readonly logger = new Logger(IndicadoresProductividadService.name);

    constructor(
        @InjectRepository(CarteraEntity)
        private carteraRepo: Repository<CarteraEntity>,
        @InjectRepository(SubcalculosPeriodoEntity)
        private subcalculosRepo: Repository<SubcalculosPeriodoEntity>
    ) { }

    async calcularYGuardarSubcalculos(
        params: ParametrosCalculoSubcalculos
    ): Promise<SubcalculosCalculados[]> {
        try {
            this.logger.log(
                `Iniciando cálculo de subcálculos para institución: ${params.idInstitucion}`
            );

            const resultados: SubcalculosCalculados[] = [];

            for (const periodo of params.periodos) {
                const subcalculos = await this.calcularSubcalculosPorPeriodo(
                    params.idInstitucion,
                    periodo
                );
                resultados.push(subcalculos);

                // Guardar en base de datos
                await this.guardarSubcalculos(params.idInstitucion, subcalculos);
            }

            this.logger.log(
                `Subcálculos calculados y guardados: ${resultados.length} períodos`
            );
            return resultados;
        } catch (error) {
            this.logger.error(`Error calculando subcálculos: ${error.message}`);
            throw new BadRequestException(
                `Error al calcular subcálculos: ${error.message}`
            );
        }
    }

    private async calcularSubcalculosPorPeriodo(
        idInstitucion: string,
        periodo: PeriodoInput
    ): Promise<SubcalculosCalculados> {
        // Definir rango del mes
        const inicioPeriodo = new Date(periodo.año, periodo.mes - 1, 1);
        const finPeriodo = new Date(periodo.año, periodo.mes, 0, 23, 59, 59, 999);
        const finPeriodoFin = new Date(finPeriodo.getFullYear(), finPeriodo.getMonth(), finPeriodo.getDate(), 23, 59, 59);

        // Inicio del año
        const inicioAño = new Date(periodo.año, 0, 1);

        // 1. Número total de socios-clientes en el período (sin CARTERA SANEADA, sin duplicados por DPI)
        const numeroTotalSociosClientes = await this.obtenerNumeroTotalSociosClientes(
            idInstitucion,
            periodo.mes,
            periodo.año
        );

        // 2. Número de socios-clientes nuevos en el mes (sin CARTERA SANEADA, sin duplicados por DPI)
        const numeroSociosClientesNuevosEnMes = await this.obtenerSociosClientesNuevosEnMes(
            idInstitucion,
            periodo.mes,
            periodo.año
        );

        // 3. Número de socios-clientes nuevos en el año (acumulado, sin CARTERA SANEADA, sin duplicados por DPI)
        const numeroSociosClientesNuevosEnAño = await this.obtenerSociosClientesNuevosEnAño(
            idInstitucion,
            inicioAño,
            finPeriodoFin
        );

        // 4. Número de créditos vigentes (al final del período)
        const numeroCreditosVigentes = await this.carteraRepo.count({
            where: {
                idInstitucion,
                estatusCredito: 'VIGENTE AL DIA'
            }
        });

        // 5. Número de créditos desembolsados en el mes
        const numeroCreditosDesembolsadosEnMes = await this.carteraRepo
            .createQueryBuilder('c')
            .select('COUNT(DISTINCT c.idCredito)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: inicioPeriodo })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: finPeriodoFin })
            .getRawOne()
            .then(result => parseInt(result?.total || 0));

        // 6. Número de créditos desembolsados en el año
        const numeroCreditosDesembolsadosEnAño = await this.carteraRepo
            .createQueryBuilder('c')
            .select('COUNT(DISTINCT c.idCredito)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: inicioAño })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: finPeriodoFin })
            .getRawOne()
            .then(result => parseInt(result?.total || 0));

        // 7. Monto créditos desembolsado en el mes
        const montoCreditosDesembolsadoEnMes = await this.obtenerMontoDesembolsadoEnMes(
            idInstitucion,
            inicioPeriodo,
            finPeriodoFin
        );

        // 8. Monto créditos desembolsado en el año
        const montoCreditosDesembolsadoEnAño = await this.obtenerMontoDesembolsadoEnAño(
            idInstitucion,
            inicioAño,
            finPeriodoFin
        );

        const nombreMes = inicioPeriodo.toLocaleString('es-ES', {
            month: 'short',
            year: '2-digit'
        });

        return {
            periodo: nombreMes,
            mes: periodo.mes,
            año: periodo.año,
            numeroTotalEmpleados: periodo.numeroTotalEmpleados,
            numeroDiasPromedioTrabajo: periodo.numeroDiasPromedioTrabajo || null,
            numeroTotalSociosClientes,
            numeroSociosClientesNuevosEnMes,
            numeroSociosClientesNuevosEnAño,
            numeroCreditosVigentes,
            numeroCreditosDesembolsadosEnMes,
            numeroCreditosDesembolsadosEnAño,
            montoCreditosDesembolsadoEnMes,
            montoCreditosDesembolsadoEnAño
        };
    }

    private async obtenerNumeroTotalSociosClientes(
        idInstitucion: string,
        mes: number,
        anio: number
    ): Promise<number> {
        const result = await this.carteraRepo
            .createQueryBuilder('c')
            .select('COUNT(DISTINCT c.dpi)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.mesCorte = :mes', { mes })
            .andWhere('c.anioCorte = :anio', { anio: anio })
            .andWhere('c.estatusCredito != :estatusSaneada', { estatusSaneada: 'CARTERA SANEADA' })
            .getRawOne();

        return parseInt(result?.total || 0);
    }

    private async obtenerSociosClientesNuevosEnMes(
        idInstitucion: string,
        mes: number,
        anio: number
    ): Promise<number> {
        const inicioPeriodo = new Date(anio, mes - 1, 1);
        const finPeriodo = new Date(anio, mes, 0);

        const result = await this.carteraRepo
            .createQueryBuilder('c')
            .select('COUNT(c.claveSocio)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: inicioPeriodo })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: finPeriodo })
            .andWhere('c.ciclo = :ciclo', { ciclo: 1 })
            .getRawOne();

        return parseInt(result?.total || 0);
    }

    private async obtenerSociosClientesNuevosEnAño(
        idInstitucion: string,
        fechaInicio: Date,
        fechaFin: Date
    ): Promise<number> {
        const result = await this.carteraRepo
            .createQueryBuilder('c')
            .select('COUNT(DISTINCT c.claveSocio)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.estatusCredito != :estatusSaneada', { estatusSaneada: 'CARTERA SANEADA' })
            .andWhere('c.deshabilitado = :deshabilitado', { deshabilitado: false })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: fechaInicio })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: fechaFin })
            .getRawOne();

        return parseInt(result?.total || 0);
    }

    private async obtenerMontoDesembolsadoEnMes(
        idInstitucion: string,
        fechaInicio: Date,
        fechaFin: Date
    ): Promise<number> {
        const result = await this.carteraRepo
            .createQueryBuilder('c')
            .select('SUM(c.montoOtorgado)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: fechaInicio })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: fechaFin })
            .getRawOne();

        return parseFloat(result.total) || 0;
    }

    private async obtenerMontoDesembolsadoEnAño(
        idInstitucion: string,
        fechaInicio: Date,
        fechaFin: Date
    ): Promise<number> {
        const result = await this.carteraRepo
            .createQueryBuilder('c')
            .select('SUM(c.montoOtorgado)', 'total')
            .where('c.idInstitucion = :idInstitucion', { idInstitucion })
            .andWhere('c.fechaOtorgamiento >= :inicio', { inicio: fechaInicio })
            .andWhere('c.fechaOtorgamiento <= :fin', { fin: fechaFin })
            .getRawOne();

        return parseFloat(result.total) || 0;
    }

    private async guardarSubcalculos(
        idInstitucion: string,
        subcalculos: SubcalculosCalculados
    ): Promise<void> {
        // Buscar si ya existe
        const existente = await this.subcalculosRepo.findOne({
            where: {
                idInstitucion,
                año: subcalculos.año,
                mes: subcalculos.mes
            }
        });

        if (existente) {
            // Actualizar
            await this.subcalculosRepo.update(existente.id, {
                numeroTotalEmpleados: subcalculos.numeroTotalEmpleados,
                numeroDiasPromedioTrabajo: subcalculos.numeroDiasPromedioTrabajo,
                numeroTotalSociosClientes: subcalculos.numeroTotalSociosClientes,
                numeroSociosClientesNuevosEnMes: subcalculos.numeroSociosClientesNuevosEnMes,
                numeroSociosClientesNuevosEnAño: subcalculos.numeroSociosClientesNuevosEnAño,
                numeroCreditosVigentes: subcalculos.numeroCreditosVigentes,
                numeroCreditosDesembolsadosEnMes: subcalculos.numeroCreditosDesembolsadosEnMes,
                numeroCreditosDesembolsadosEnAño: subcalculos.numeroCreditosDesembolsadosEnAño,
                montoCreditosDesembolsadoEnMes: subcalculos.montoCreditosDesembolsadoEnMes,
                montoCreditosDesembolsadoEnAño: subcalculos.montoCreditosDesembolsadoEnAño
            });
        } else {
            // Crear nuevo
            const nuevoSubcalculo = this.subcalculosRepo.create({
                idInstitucion,
                año: subcalculos.año,
                mes: subcalculos.mes,
                numeroTotalEmpleados: subcalculos.numeroTotalEmpleados,
                numeroDiasPromedioTrabajo: subcalculos.numeroDiasPromedioTrabajo,
                numeroTotalSociosClientes: subcalculos.numeroTotalSociosClientes,
                numeroSociosClientesNuevosEnMes: subcalculos.numeroSociosClientesNuevosEnMes,
                numeroSociosClientesNuevosEnAño: subcalculos.numeroSociosClientesNuevosEnAño,
                numeroCreditosVigentes: subcalculos.numeroCreditosVigentes,
                numeroCreditosDesembolsadosEnMes: subcalculos.numeroCreditosDesembolsadosEnMes,
                numeroCreditosDesembolsadosEnAño: subcalculos.numeroCreditosDesembolsadosEnAño,
                montoCreditosDesembolsadoEnMes: subcalculos.montoCreditosDesembolsadoEnMes,
                montoCreditosDesembolsadoEnAño: subcalculos.montoCreditosDesembolsadoEnAño
            });

            await this.subcalculosRepo.save(nuevoSubcalculo);
        }
    }
}