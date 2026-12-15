import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { CurrentUserId } from '../auth/current-user.decorator';
import { SessionSetsService } from './session-sets.service';
import { SetTargetsDto } from './dto/set-targets.dto';
import { UpdateSetDto } from './dto/update-set.dto';

// No prefix: adding starts from the session exercise, the rest from the set
@Controller()
export class SessionSetsController {
    constructor(private readonly sessionSetsService: SessionSetsService) {}

    @Post('session-exercises/:id/sets')
    addSet(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) sessionExerciseId: string,
        @Body() dto: SetTargetsDto,
    ) {
        return this.sessionSetsService.addSet(userId, sessionExerciseId, dto);
    }

    @Patch('session-sets/:id')
    updateSet(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: UpdateSetDto,
    ) {
        return this.sessionSetsService.updateSet(userId, id, dto);
    }

    @Delete('session-sets/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    removeSet(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionSetsService.removeSet(userId, id);
    }
}
