import { Module } from '@nestjs/common';
import { WorkoutSessionsController } from './workout-sessions.controller';
import { WorkoutSessionsService } from './workout-sessions.service';
import { SessionAccessService } from './session-access.service';
import { SessionExercisesController } from './session-exercises.controller';
import { SessionExercisesService } from './session-exercises.service';
import { SessionSetsController } from './session-sets.controller';
import { SessionSetsService } from './session-sets.service';

@Module({
  controllers: [WorkoutSessionsController, SessionExercisesController, SessionSetsController],
  providers: [WorkoutSessionsService, SessionAccessService, SessionExercisesService, SessionSetsService]
})
export class WorkoutSessionsModule {}
