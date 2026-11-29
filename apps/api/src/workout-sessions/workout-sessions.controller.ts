import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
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
}
