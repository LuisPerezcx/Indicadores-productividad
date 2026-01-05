import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException, Param, Logger, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CarteraImportService } from '../services/cartera-import.service';

@Controller('api/v1/cartera')
export class CarteraImportController {
  private readonly logger = new Logger(CarteraImportController.name);

  constructor(private carteraImportService: CarteraImportService) { }

  @Post('import/:idInstitucion')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCartera(
    @UploadedFile() file: any,
    @Param('idInstitucion') idInstitucion: string,
    @Query('mesCorte') mesCorte: string,
    @Query('anioCorte') anioCorte: string
  ) {
    if (!file) {
      throw new BadRequestException('No se proporcionó archivo');
    }

    if (!file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException('El archivo debe ser Excel (.xlsx o .xls)');
    }

    this.logger.log(`Recibiendo carga para institución: ${idInstitucion}`);
    return this.carteraImportService.importarCartera(
      file.buffer,
      idInstitucion,
      parseInt(mesCorte),
      parseInt(anioCorte)
    );
  }


}