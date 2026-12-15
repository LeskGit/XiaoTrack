import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { FinishSessionDto } from './dto/finish-session.dto';
import { CurrentUserId } from '../auth/current-user.decorator';
import { WorkoutSessionsService } from './workout-sessions.service';

@Controller('sessions')
export class WorkoutSessionsController {
    constructor(private readonly sessionService: WorkoutSessionsService) {}

    @Post()
    createSession(@Body() dto: CreateSessionDto, @CurrentUserId() userId: string) {
        return this.sessionService.createSession(userId, dto);
    }

    @Get()
    findSessions(@CurrentUserId() userId: string) {
        return this.sessionService.findSessions(userId);
    }

    @Get(':id')
    findSession(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionService.findSession(userId, id);
    }

    @Patch(':id')
    updateSession(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: UpdateSessionDto,
    ) {
        return this.sessionService.updateSession(userId, id, dto);
    }

    // 204: nothing to send back, the front knows what it deleted
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteSession(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionService.deleteSession(userId, id);
    }

    // Transitions create nothing: 200, not the 201 a POST returns by default
    @Post(':id/start')
    @HttpCode(HttpStatus.OK)
    startSession(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionService.startSession(userId, id);
    }

    @Post(':id/finish')
    @HttpCode(HttpStatus.OK)
    finishSession(
        @CurrentUserId() userId: string,
        @Param('id', ParseIdPipe) id: string,
        @Body() dto: FinishSessionDto,
    ) {
        return this.sessionService.finishSession(userId, id, dto);
    }

    @Post(':id/reopen')
    @HttpCode(HttpStatus.OK)
    reopenSession(@CurrentUserId() userId: string, @Param('id', ParseIdPipe) id: string) {
        return this.sessionService.reopenSession(userId, id);
    }
}
