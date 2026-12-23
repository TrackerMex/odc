import { IsUUID } from 'class-validator';
export class UploadQuotationDto {
  @IsUUID('4') operationId: string;
}
