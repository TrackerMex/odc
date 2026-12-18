import { RemoveQuotationUseCase } from '../../application/use-cases/remove-quotation.usecase';
import { GetQuotationsUseCase } from '../../application/use-cases/get-quotations.usecase';
import {
  Body,
  Delete,
  HttpCode,
  Get,
  Redirect,
  Header,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Roles } from '../../../auth/infrastructure/decorators/roles.decorator';
import { UploadQuotationDto } from '../../application/dto/upload-quotation.dto';
import { UploadQuotationUseCase } from '../../application/use-cases/upload-quotation.usecase';
import {
  actorFrom,
  rethrowDomainError,
  type RequestWithSession,
} from './odc.controller';
import {
  createOdcFilePipe,
  OdcUploadInterceptor,
} from './odc-upload.validation';

@Controller('odcs/:id/quotations')
export class QuotationsController {
  constructor(
    private readonly removeQuotation: RemoveQuotationUseCase,
    private readonly read: GetQuotationsUseCase,
    private readonly upload: UploadQuotationUseCase,
  ) {}
  @Post()
  @Roles('DIRECTOR_OPS')
  @UseInterceptors(OdcUploadInterceptor(['operationId'], 'utf8'))
  async add(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UploadQuotationDto,
    @UploadedFile(createOdcFilePipe()) file: Express.Multer.File,
    @Req() request: RequestWithSession,
  ) {
    try {
      return await this.upload.execute(id, actorFrom(request), {
        operationId: dto.operationId,
        name: file.originalname,
        buffer: file.buffer,
        mimeType: file.mimetype,
      });
    } catch (error) {
      rethrowDomainError(error);
    }
  }
  @Get()
  async list(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: RequestWithSession,
  ) {
    try {
      return await this.read.list(id, actorFrom(request));
    } catch (error) {
      rethrowDomainError(error);
    }
  }
  @Get(':quotationId/file')
  @Redirect()
  @Header('Cache-Control', 'private, no-store')
  async file(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('quotationId', ParseUUIDPipe) quotationId: string,
    @Req() request: RequestWithSession,
  ) {
    try {
      return {
        url: await this.read.file(id, quotationId, actorFrom(request)),
        statusCode: 302,
      };
    } catch (error) {
      rethrowDomainError(error);
    }
  }
  @Delete(':quotationId')
  @Roles('DIRECTOR_OPS')
  @HttpCode(204)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('quotationId', ParseUUIDPipe) quotationId: string,
    @Req() request: RequestWithSession,
  ) {
    try {
      await this.removeQuotation.execute(id, quotationId, actorFrom(request));
    } catch (error) {
      rethrowDomainError(error);
    }
  }
}
