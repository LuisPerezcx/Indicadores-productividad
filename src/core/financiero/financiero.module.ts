import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CarteraEntity } from './domain/entities/cartera.entity';
import { SubcalculosPeriodoEntity } from './domain/entities/subcalculos.entity';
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
} from './domain/entities/catalogs';
import { CarteraImportService } from './services/cartera-import.service';
import { CarteraImportController } from './controllers/cartera-import.controller';
import { IndicadoresProductividadService } from './services/indicadores-productividad.service';
import { IndicadoresProductividadController } from './controllers/indicadores-productividad.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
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
    ])
  ],
  providers: [CarteraImportService, IndicadoresProductividadService],
  controllers: [CarteraImportController, IndicadoresProductividadController],
  exports: [CarteraImportService]
})
export class FinancieroModule { }