import { Controller, Post, Body } from '@nestjs/common';
import { IndicadoresProductividadService } from '../services/indicadores-productividad.service';
import type { ParametrosCalculoSubcalculos, SubcalculosCalculados } from '../domain/dtos/subcalculos-calculados.dto';

@Controller('api/v1/indicadores-productividad')
export class IndicadoresProductividadController {
    constructor(
        private readonly indicadoresService: IndicadoresProductividadService
    ) { }

    @Post('calcular-subcalculos')
    async calcularSubcalculos(@Body() body: ParametrosCalculoSubcalculos): Promise<SubcalculosCalculados[]> {
        return await this.indicadoresService.calcularYGuardarSubcalculos(body);
    }
}