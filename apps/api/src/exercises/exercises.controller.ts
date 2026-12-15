import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { CurrentUserId } from '../auth/current-user.decorator';
import { ExercisesService } from './exercises.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Controller('exercises')
export class ExercisesController {
    constructor(private readonly exercisesService: ExercisesService) {}

    // GET /api/exercises
    @Get()
    findAll(@CurrentUserId() userId: string) {
    return this.exercisesService.findAll(userId);
    }

    // POST /api/exercises
    @Post()
    createExercise(@Body() dto: CreateExerciseDto, @CurrentUserId() userId: string) {
        return this.exercisesService.createExercise(userId, dto);
    }

    // PATCH /api/exercises/:id
    @Patch(':id')
    updateExercise(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: UpdateExerciseDto
    ) {
        return this.exercisesService.updateExercise(userId, id, dto);
    }

    @Patch(':id/preferences')
    updateExercisePreferences(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: UpdatePreferencesDto
    ) {
        return this.exercisesService.updatePreferences(userId, id, dto);
    }
}

