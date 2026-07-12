import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@ApiTags('用户')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  @Get('me')
  getMe(@Request() req) { return this.service.getProfile(req.user.id); }

  @Put('me')
  updateMe(@Request() req, @Body() body: { name?: string; avatar?: string }) {
    return this.service.updateProfile(req.user.id, body);
  }

  @Put('me/settings')
  updateSettings(@Request() req, @Body() body: any) {
    return this.service.updateSettings(req.user.id, body);
  }
}
