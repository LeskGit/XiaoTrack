import { Module } from '@nestjs/common';
import { WorkoutSessionsController } from './workout-sessions.controller';
import { WorkoutSessionsService } from './workout-sessions.service';
import { SessionAccessService } from './session-access.service';
import { SessionExercisesController } from './session-exercises.controller';
import { SessionExercisesService } from './session-exercises.service';

@Module({
  controllers: [WorkoutSessionsController, SessionExercisesController],
  providers: [WorkoutSessionsService, SessionAccessService, SessionExercisesService]
})
export class WorkoutSessionsModule {}
