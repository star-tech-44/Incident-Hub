import type { Incident, IncidentDashboard } from '@incident-hub/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { FilterIncidentsDto } from './dto/filter-incidents.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { IncidentsService } from './incidents.service';

@ApiTags('incidents')
@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get incident metrics and the current timeline' })
  dashboard(): IncidentDashboard {
    return this.incidentsService.dashboard();
  }

  @Get()
  @ApiOperation({ summary: 'List incidents with optional filters' })
  findAll(@Query() filters: FilterIncidentsDto): Incident[] {
    return this.incidentsService.findAll(filters.status, filters.severity);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one incident' })
  findOne(@Param('id', new ParseUUIDPipe()) id: string): Incident {
    return this.incidentsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Declare a new incident' })
  create(@Body() input: CreateIncidentDto): Incident {
    return this.incidentsService.create(input);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update incident details or response status' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() input: UpdateIncidentDto,
  ): Incident {
    return this.incidentsService.update(id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove an incident' })
  remove(@Param('id', new ParseUUIDPipe()) id: string): void {
    this.incidentsService.remove(id);
  }
}
