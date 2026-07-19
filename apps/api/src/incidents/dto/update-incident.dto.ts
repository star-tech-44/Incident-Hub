import { incidentStatuses, type IncidentStatus } from '@incident-hub/shared';
import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { CreateIncidentDto } from './create-incident.dto';

export class UpdateIncidentDto extends PartialType(CreateIncidentDto) {
  @ApiPropertyOptional({ enum: incidentStatuses })
  @IsOptional()
  @IsIn(incidentStatuses)
  status?: IncidentStatus;
}
