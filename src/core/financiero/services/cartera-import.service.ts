import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { CarteraEntity } from '../domain/entities/cartera.entity';
import {
  SucursalCatalogEntity,
  ZonaCatalogEntity,
  TipoCreditoCatalogEntity,
  ProductoCatalogEntity,
  OficialCreditoCatalogEntity,
  GarantiaCatalogEntity,
  SectorCatalogEntity,
  CategoriaMorosidadCatalogEntity,
  EstatusCreditoCatalogEntity,
  NivelAprobacionCatalogEntity,
  MetodologiaCatalogEntity,
  MunicipioCatalogEntity,
  DepartamentoCatalogEntity,
  GeneroCatalogEntity
} from '../domain/entities/catalogs';

interface CatalogConfig {
  name: string;
  repo: Repository<any>;
}

interface ResultadoImportacion {
  insertados: number;
  conError: number;
  errores: Array<{ fila: number; idCredito: any; error: string }>;
}

@Injectable()
export class CarteraImportService {
  private readonly logger = new Logger(CarteraImportService.name);
  private readonly batchSize = 1;

  private catalogConfigs: Map<string, CatalogConfig>;

  constructor(
    @InjectRepository(CarteraEntity)
    private carteraRepo: Repository<CarteraEntity>,
    @InjectRepository(SucursalCatalogEntity)
    private sucursalRepo: Repository<SucursalCatalogEntity>,
    @InjectRepository(ZonaCatalogEntity)
    private zonaRepo: Repository<ZonaCatalogEntity>,
    @InjectRepository(TipoCreditoCatalogEntity)
    private tipoCreditoRepo: Repository<TipoCreditoCatalogEntity>,
    @InjectRepository(ProductoCatalogEntity)
    private productoRepo: Repository<ProductoCatalogEntity>,
    @InjectRepository(OficialCreditoCatalogEntity)
    private oficialCreditoRepo: Repository<OficialCreditoCatalogEntity>,
    @InjectRepository(GarantiaCatalogEntity)
    private garantiaRepo: Repository<GarantiaCatalogEntity>,
    @InjectRepository(SectorCatalogEntity)
    private sectorRepo: Repository<SectorCatalogEntity>,
    @InjectRepository(CategoriaMorosidadCatalogEntity)
    private categoriaMorosidadRepo: Repository<CategoriaMorosidadCatalogEntity>,
    @InjectRepository(EstatusCreditoCatalogEntity)
    private estatusCreditoRepo: Repository<EstatusCreditoCatalogEntity>,
    @InjectRepository(NivelAprobacionCatalogEntity)
    private nivelAprobacionRepo: Repository<NivelAprobacionCatalogEntity>,
    @InjectRepository(MetodologiaCatalogEntity)
    private metodologiaRepo: Repository<MetodologiaCatalogEntity>,
    @InjectRepository(MunicipioCatalogEntity)
    private municipioRepo: Repository<MunicipioCatalogEntity>,
    @InjectRepository(DepartamentoCatalogEntity)
    private departamentoRepo: Repository<DepartamentoCatalogEntity>,
    @InjectRepository(GeneroCatalogEntity)
    private generoRepo: Repository<GeneroCatalogEntity>
  ) {
    this.inicializarCatalogos();
  }

  private inicializarCatalogos(): void {
    this.catalogConfigs = new Map([
      ['generos', { name: 'Género', repo: this.generoRepo }],
      ['sucursales', { name: 'Sucursal', repo: this.sucursalRepo }],
      ['zonas', { name: 'Zona', repo: this.zonaRepo }],
      ['tiposCredito', { name: 'TipoCrédito', repo: this.tipoCreditoRepo }],
      ['productos', { name: 'Producto', repo: this.productoRepo }],
      ['oficiales', { name: 'OficialCredito', repo: this.oficialCreditoRepo }],
      ['garantias', { name: 'Garantía', repo: this.garantiaRepo }],
      ['sectores', { name: 'Sector', repo: this.sectorRepo }],
      ['categoriasMorosidad', { name: 'BandaMorosidad', repo: this.categoriaMorosidadRepo }],
      ['estatusCredito', { name: 'EstatusCrédito', repo: this.estatusCreditoRepo }],
      ['niveles', { name: 'Nivel de aprobación', repo: this.nivelAprobacionRepo }],
      ['metodologias', { name: 'Metodología', repo: this.metodologiaRepo }],
      ['municipios', { name: 'Municipio', repo: this.municipioRepo }],
      ['departamentos', { name: 'Departamento', repo: this.departamentoRepo }],
    ]);
  }

  async importarCartera(file: Buffer, idInstitucion: string, mesCorte: number, anioCorte: number) {
    try {
      this.logger.log(`Iniciando importación para institución: ${idInstitucion}`);

      const workbook = XLSX.read(file, { type: 'buffer' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const datos = XLSX.utils.sheet_to_json(worksheet, { raw: true, defval: '' });

      if (!datos || datos.length === 0) {
        throw new BadRequestException('El archivo Excel está vacío');
      }

      this.logger.log(`Total de registros: ${datos.length}`);

      const catalogos = this.extraerCatalogos(datos);
      await this.procesarCatalogos(catalogos, idInstitucion);
      const resultado = await this.procesarCartera(datos, idInstitucion, mesCorte, anioCorte);

      return {
        mensaje: 'Importación completada exitosamente',
        totalRegistros: datos.length,
        registrosInsertados: resultado.insertados,
        registrosConError: resultado.conError,
        errores: resultado.errores
      };
    } catch (error) {
      this.logger.error(`Error en importación: ${error.message}`);
      throw new BadRequestException(`Error al importar cartera: ${error.message}`);
    }
  }

  private extraerCatalogos(datos: any[]): Map<string, Map<string, any>> {
    const catalogos = new Map<string, Map<string, any>>();

    for (const [key] of this.catalogConfigs) {
      catalogos.set(key, new Map());
    }

    datos.forEach((row) => {
      for (const [key, config] of this.catalogConfigs) {
        const valor = this.limpiar(row[config.name]);

        // Para municipios, requiere departamento
        if (key === 'municipios') {
          const departamento = this.limpiar(row['Departamento']);
          if (valor && departamento) {
            const map = catalogos.get(key)!;
            map.set(valor, {
              codigo: valor,
              nombre: valor,
              departamento
            });
          }
        } else if (valor) {
          const map = catalogos.get(key)!;
          map.set(valor, { codigo: valor, nombre: valor });
        }
      }
    });

    return catalogos;
  }

  private async procesarCatalogos(
    catalogos: Map<string, Map<string, any>>,
    idInstitucion: string
  ): Promise<void> {
    try {
      for (const [key, config] of this.catalogConfigs) {
        const datos = catalogos.get(key);
        if (!datos) continue;

        for (const [codigo, data] of datos) {
          const existe = await config.repo.findOne({
            where: { codigo, idInstitucion }
          });

          if (!existe) {
            const nuevoRegistro: any = {
              id: uuidv4(),
              idInstitucion,
              codigo,
              nombre: data.nombre,
              activo: true
            };

            // Agregar departamento para municipios
            if (key === 'municipios' && data.departamento) {
              nuevoRegistro.departamento = data.departamento;
            }

            await config.repo.save(nuevoRegistro);
            this.logger.debug(`Catálogo ${key} creado: ${codigo}`);
          }
        }
      }

      this.logger.log('Catálogos procesados exitosamente');
    } catch (error) {
      this.logger.error(`Error procesando catálogos: ${error.message}`);
      throw error;
    }
  }

  private async procesarCartera(datos: any[], idInstitucion: string, mesCorte: number, anioCorte: number): Promise<ResultadoImportacion> {
    const resultado: ResultadoImportacion = {
      insertados: 0,
      conError: 0,
      errores: []
    };

    for (let i = 0; i < datos.length; i++) {
      try {
        const cartera = this.mapearCartera(datos[i], idInstitucion, mesCorte, anioCorte);
        await this.carteraRepo.save(cartera);
        resultado.insertados++;
      } catch (error: any) {
        // Ignora errores de duplicados (23505 = unique constraint)
        if (error.code === '23505') {
          this.logger.debug(`Duplicado ignorado: ${datos[i]['IdCrédito']}`);
        } else {
          resultado.conError++;
          resultado.errores.push({
            fila: i + 2,
            idCredito: datos[i]['IdCrédito'],
            error: error instanceof Error ? error.message : String(error)
          });
        }
      }
    }

    this.logger.log(
      `Cartera procesada: ${resultado.insertados} insertados, ${resultado.conError} errores`
    );
    return resultado;
  }

  private mapearCartera(row: any, idInstitucion: string, mesCorte: number, anioCorte: number): CarteraEntity {
    const cartera = new CarteraEntity();

    cartera.id = uuidv4();
    cartera.idInstitucion = idInstitucion;
    cartera.claveSocio = this.limpiar(row['NombreSocio'])?.substring(0, 50) || 'SIN_CLAVE';
    cartera.nombreSocio = this.limpiar(row['NombreSocio']) || '';
    cartera.genero = this.limpiar(row['Género']) || '';
    cartera.idCredito = this.limpiar(row['IdCrédito']) || '';
    cartera.sucursal = this.limpiar(row['Sucursal']) || '';
    cartera.zona = this.limpiar(row['Zona']) || '';
    cartera.tipoCredito = this.limpiar(row['TipoCrédito']) || '';
    cartera.producto = this.limpiar(row['Producto']) || '';
    cartera.deshabilitado = this.limpiar(row['Deshabilitado']) === 'Sí';
    cartera.oficialCredito = this.limpiar(row['OficialCredito']) || '';
    cartera.garantia = this.limpiar(row['Garantía']) || '';
    cartera.sector = this.limpiar(row['Sector']) || '';
    cartera.montoOtorgado = this.parseMoneda(row['MontoOtorgado']);
    cartera.fechaOtorgamiento = this.parseFecha(row['FechaOtorgamiento']) || new Date();
    cartera.plazoCredito = this.parseNumero(row['PlazoCredito']);
    cartera.frecuenciaPago = this.parseNumero(row['FrecuenciaPago']);
    cartera.ciclo = this.parseNumero(row['Ciclo']);
    cartera.numeroCuotas = this.parseNumero(row['NúmeroCuotas']);
    cartera.cuota = this.parseMoneda(row['Cuota']);
    cartera.vGarantia = this.parseMoneda(row['VGarantía']);
    cartera.categoriaMorosidad = this.limpiar(row['BandaMorosidad']) || '';
    cartera.estatusCredito = this.limpiar(row['EstatusCrédito']) || '';
    cartera.saldoActual = this.parseMoneda(row['SaldoActual']);
    cartera.saldoIntereses = this.parseMoneda(row['SaldoIntereses']);
    cartera.diasMora = this.parseNumero(row['DiasMora']);
    cartera.nivelAprobacion = this.limpiar(row['Nivel de aprobación']) || '';
    cartera.provisionesConstituidas = this.parseMoneda(row['Provisiones constituidas']);
    cartera.vinculados = this.limpiar(row['Vinculados']) || '';
    cartera.metodologia = this.limpiar(row['Metodología']) || '';
    cartera.edad = this.parseNumero(row['Edad']);
    cartera.fuentesPago = this.limpiar(row['Fuentes de Pago']) || '';
    cartera.fechaVencimiento = this.parseFecha(row['FechaVencimiento']) || new Date();
    cartera.tipoInteres = this.limpiar(row['TipoInteres']) || '';
    cartera.tasaInteres = this.parseNumero(row['TasaInteres']);
    cartera.municipio = this.limpiar(row['Municipio']) || '';
    cartera.departamento = this.limpiar(row['Departamento']) || '';
    cartera.profesion = this.limpiar(row['Profesión']) || '';
    cartera.ocupacion = this.limpiar(row['Ocupación']) || '';
    cartera.dpi = this.limpiar(row['DPI']) || '';
    cartera.etnia = this.limpiar(row['Etnia']) || '';
    cartera.estadoCivil = this.limpiar(row['EstadoCivil']) || '';
    cartera.nivelEducativo = this.limpiar(row['NivelEducativo']) || '';
    cartera.tipoVivienda = this.limpiar(row['TipoVivienda']) || '';
    cartera.frecuenciaIntereses = this.limpiar(row['FrecuenciaInteres']) || '';
    cartera.mesCorte = mesCorte;
    cartera.anioCorte = anioCorte;

    return cartera;
  }

  private limpiar(valor: any): string {
    if (!valor) return '';
    return String(valor).trim();
  }

  private parseNumero(valor: any): number {
    if (!valor) return 0;
    const num = parseFloat(String(valor).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : num;
  }

  private parseMoneda(valor: any): number {
    if (!valor) return 0;
    const num = parseFloat(String(valor).replace(/[Q,\s]/g, ''));
    return isNaN(num) ? 0 : num;
  }

  private parseFecha(valor: any): Date | null {
    if (!valor) return null;

    if (typeof valor === 'number') {
      // Serial de Excel: días desde 1899-12-30
      const excelEpoch = new Date(1899, 11, 30);
      const fecha = new Date(excelEpoch.getTime() + valor * 86400000);
      return isNaN(fecha.getTime()) ? null : fecha;
    }

    const strValor = String(valor).trim();

    // Formato DD/MM/YYYY
    const partes = strValor.split('/');
    if (partes.length === 3) {
      const dia = parseInt(partes[0], 10);
      const mes = parseInt(partes[1], 10) - 1; // Meses en JS son 0-11
      const año = parseInt(partes[2], 10);

      const fecha = new Date(año, mes, dia);
      return isNaN(fecha.getTime()) ? null : fecha;
    }

    // Intenta parsear como ISO o cualquier otro formato
    const fecha = new Date(strValor);
    return isNaN(fecha.getTime()) ? null : fecha;
  }
}