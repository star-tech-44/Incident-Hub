import {
  incidentSeverities,
  incidentStatuses,
  type IncidentSeverity,
  type IncidentStatus,
} from '@incident-hub/shared';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

export class FilterIncidentsDto {
  @ApiPropertyOptional({ enum: incidentStatuses })
  @IsOptional()
  @IsIn(incidentStatuses)
  status?: IncidentStatus;

  @ApiPropertyOptional({ enum: incidentSeverities })
  @IsOptional()
  @IsIn(incidentSeverities)
  severity?: IncidentSeverity;
}
