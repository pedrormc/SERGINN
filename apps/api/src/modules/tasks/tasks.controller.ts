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
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator'
import { TasksService } from './tasks.service'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'
import { ListTasksQuery } from './dto/list-tasks.query'

@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly service: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista tarefas' })
  list(@Query() query: ListTasksQuery, @CurrentUser() user: AuthUser) {
    return this.service.list(query, user)
  }

  @Post()
  @ApiOperation({ summary: 'Cria tarefa' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.service.create(dto, user)
  }

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard de tarefas (contadores)' })
  summary(@CurrentUser() user: AuthUser) {
    return this.service.summary(user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca tarefa por id' })
  getById(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.getById(id, user)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza tarefa' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(id, dto, user)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove tarefa' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    await this.service.remove(id, user)
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Marca tarefa como concluída' })
  complete(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.complete(id, user)
  }
}
