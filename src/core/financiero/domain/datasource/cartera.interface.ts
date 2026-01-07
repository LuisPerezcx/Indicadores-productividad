export interface ICartera {
    claveSocio: string;
    nombreSocio: string;
    genero: string; //catalogo
    idCredito: string;
    sucursal: string; //catalogo
    zona: string; //catalogo
    tipoCredito: string; //catalogo
    producto: string; //catalogo
    deshabilitado: boolean;
    oficialCredito: string; //catalogo
    garantia: string; //catalogo
    sector: string; //catalogo
    montoOtorgado: number;
    fechaOtorgamiento: Date;
    plazoCredito: number;
    frecuenciaPago: number;
    ciclo: number;
    numeroCuotas: number;
    cuota: number;
    vGarantia: number;
    categoriaMorosidad: string;//catalogo
    estatusCredito: string; //catalogo
    saldoActual: number;
    saldoIntereses: number;
    diasMora: number;
    nivelAprobacion: string; //catalogo
    provisionesConstituidas: number;
    vinculados: string; //catalogo?? en la bd viene vacio
    metodologia: string; //catalogo
    edad: number;
    fuentesPago: string; //catalogo?? en la bd viene vacio
    fechaVencimiento: Date;
    tipoInteres: string;
    tasaInteres: number;
    municipio: string; //catalogo
    departamento: string; //catalogo
    profesion: string;
    ocupacion: string;
    dpi: string; //no esta en diccionario pero en bd si
    etnia: string; //no esta en el diccionario pero en bd si HACER CATALOG
    estadoCivil: string;
    nivelEducativo: string;
    tipoVivienda: string; // no esta en diccionario pero en bd si
    frecuenciaIntereses: string;
}