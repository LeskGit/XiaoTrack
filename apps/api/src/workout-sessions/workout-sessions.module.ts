import { Module } from '@nestjs/common';
import { WorkoutSessionsController } from './workout-sessions.controller';
import { WorkoutSessionsService } from './workout-sessions.service';
import { SessionAccessService } from './session-access.service';

@Module({
  controllers: [WorkoutSessionsController],
  providers: [WorkoutSessionsService, SessionAccessService]
})
export class WorkoutSessionsModule {}
