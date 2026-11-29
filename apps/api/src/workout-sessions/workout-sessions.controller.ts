import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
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
    findSession(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.sessionService.findSession(userId, id);
    }

    @Patch(':id')
    updateSession(
        @CurrentUserId() userId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateSessionDto,
    ) {
        return this.sessionService.updateSession(userId, id, dto);
    }

    // 204: nothing to send back, the front knows what it deleted
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteSession(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.sessionService.deleteSession(userId, id);
    }
}
