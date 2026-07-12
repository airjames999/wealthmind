import {
  Controller, Post, Get, Body, Param, Query, Res, Request, UseGuards, Sse,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';

@ApiTags('AI财富教练')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private ai: AiService) {}

  @Post('chat')
  @ApiOperation({ summary: '与AI对话' })
  async chat(
    @Request() req,
    @Body() body: { message: string; conversationId?: string },
  ) {
    return this.ai.chat(req.user.id, body.conversationId || null, body.message);
  }

  @Post('chat/stream')
  @ApiOperation({ summary: '流式AI对话（SSE）' })
  async chatStream(
    @Request() req,
    @Res() res: Response,
    @Body() body: { message: string; conversationId?: string },
  ) {
    await this.ai.streamChat(req.user.id, body.conversationId || null, body.message, res);
  }

  @Get('conversations')
  @ApiOperation({ summary: '获取对话列表' })
  getConversations(@Request() req) {
    return this.ai.getConversations(req.user.id);
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: '获取对话消息' })
  getMessages(@Request() req, @Param('id') id: string) {
    return this.ai.getConversationMessages(req.user.id, id);
  }

  @Get('memories')
  @ApiOperation({ summary: '获取AI记忆' })
  getMemories(@Request() req) {
    return this.ai.getMemories(req.user.id);
  }

  @Get('insight')
  @ApiOperation({ summary: '获取今日洞察' })
  getDashboardInsight(@Request() req) {
    return this.ai.getDashboardInsight(req.user.id).then((insight) => ({ insight }));
  }

  @Post('daily-summary')
  @ApiOperation({ summary: '生成每日总结' })
  generateDailySummary(@Request() req, @Body() body: { date?: string }) {
    return this.ai.generateDailySummary(req.user.id, body.date).then((summary) => ({ summary }));
  }
}
