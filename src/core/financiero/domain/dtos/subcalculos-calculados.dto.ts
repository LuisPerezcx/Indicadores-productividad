export interface SubcalculosCalculados {
    periodo: string;
    mes: number;
    año: number;
    numeroTotalSociosClientes: number;
    numeroSociosClientesNuevosEnMes: number;
    numeroSociosClientesNuevosEnAño: number;
    numeroCreditosVigentes: number;
    numeroCreditosDesembolsadosEnMes: number;
    numeroCreditosDesembolsadosEnAño: number;
    montoCreditosDesembolsadoEnMes: number;
    montoCreditosDesembolsadoEnAño: number;
}

export interface PeriodoInput {
    mes: number;
    año: number;
}

export interface ParametrosCalculoSubcalculos {
    idInstitucion: string;
    periodos: PeriodoInput[];
}