import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { CarteraEntity } from '../core/financiero/domain/entities/cartera.entity';
import { SubcalculosPeriodoEntity } from '../core/financiero/domain/entities/subcalculos.entity';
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
} from '../core/financiero/domain/entities/catalogs';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'indicadores_productividad',
  entities: [
    CarteraEntity,
    SubcalculosPeriodoEntity,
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
  ],
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  dropSchema: false,
  migrations: ['src/migrations/*.ts'],
  migrationsTableName: 'migrations',
  migrationsRun: false
});