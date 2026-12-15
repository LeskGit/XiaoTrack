import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { CurrentUserId } from '../auth/current-user.decorator';
import { SessionExercisesService } from './session-exercises.service';
import { AddSessionExerciseDto } from './dto/add-session-exercise.dto';
import { ReorderSessionExercisesDto } from './dto/reorder-session-exercises.dto';
import { UpdateSessionExerciseDto } from './dto/update-session-exercise.dto';

// No prefix: the routes start either from the session or from the session exercise
@Controller()
export class SessionExercisesController {
    constructor(private readonly sessionExercisesService: SessionExercisesService) {}

    @Post('sessions/:id/exercises')
    addExercise(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) sessionId: string,
        @Body() dto: AddSessionExerciseDto,
    ) {
        return this.sessionExercisesService.addExercise(userId, sessionId, dto);
    }

    @Patch('sessions/:id/exercises/order')
    @HttpCode(HttpStatus.NO_CONTENT)
    reorderExercises(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) sessionId: string,
        @Body() dto: ReorderSessionExercisesDto,
    ) {
        return this.sessionExercisesService.reorderExercises(userId, sessionId, dto);
    }

    @Patch('session-exercises/:id')
    updateExercise(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: UpdateSessionExerciseDto,
    ) {
        return this.sessionExercisesService.updateExercise(userId, id, dto);
    }

    @Delete('session-exercises/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeExercise(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionExercisesService.removeExercise(userId, id);
    }
}