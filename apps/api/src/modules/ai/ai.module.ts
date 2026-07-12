import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AgentSchedulerService } from './agent-scheduler.service';

@Module({
  controllers: [AiController],
  providers: [AiService, AgentSchedulerService],
  exports: [AiService],
})
export class AiModule {}
