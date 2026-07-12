import { Controller, Get, Put, Delete, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RemindersService } from './reminders.service';

@ApiTags('提醒')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reminders')
export class RemindersController {
  constructor(private service: RemindersService) {}

  @Get()
  findAll(@Request() req) { return this.service.findAll(req.user.id); }

  @Put(':id/read')
  markRead(@Request() req, @Param('id') id: string) { return this.service.markRead(req.user.id, id); }

  @Put('read-all')
  markAllRead(@Request() req) { return this.service.markAllRead(req.user.id); }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Request() req, @Param('id') id: string) { return this.service.remove(req.user.id, id); }
}
