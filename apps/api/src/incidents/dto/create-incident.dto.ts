import {
  incidentSeverities,
  type CreateIncidentInput,
  type IncidentSeverity,
} from '@incident-hub/shared';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateIncidentDto implements CreateIncidentInput {
  @ApiProperty({ example: 'Checkout latency elevated' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  title!: string;

  @ApiProperty({ example: 'checkout-api' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  service!: string;

  @ApiProperty({ example: 'P95 latency exceeded the SLO in two regions.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  summary!: string;

  @ApiProperty({ enum: incidentSeverities, example: 'high' })
  @IsIn(incidentSeverities)
  severity!: IncidentSeverity;

  @ApiProperty({ example: 'alex@example.com' })
  @IsEmail()
  commander!: string;
}
