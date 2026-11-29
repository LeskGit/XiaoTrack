import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateSessionDto } from './dto/create-session.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { WorkoutSession } from '../generated/prisma/client';
import { TITLE_DATE_FORMAT } from './sessions.constants';

@Injectable()
export class WorkoutSessionsService {
    constructor(private readonly prisma: PrismaService) {}

    async createSession(userId: string, dto: CreateSessionDto): Promise<WorkoutSession> {
        const scheduledDate = dto.scheduledDate ? new Date(dto.scheduledDate) : null;

        return this.prisma.workoutSession.create({
            data: {
                title: dto.title ?? this.defaultTitle(scheduledDate),
                scheduledDate,
                ownerId: userId,
            },
        });
    }

    // The history list: one summary per session, not its exercises and sets (GET /sessions/:id has those)
    async findSessions(userId: string) {
        return this.prisma.workoutSession.findMany({
            where: { ownerId: userId },
            include: { _count: { select: { sessionExercises: true } } },
            // Undated drafts first, then the most recent day; same day (or both undated): newest first
            orderBy: [
                { scheduledDate: { sort: 'desc', nulls: 'first' } },
                { createdAt: 'desc' },
            ],
        });
    }

    // One session with everything the session screen needs, exercises and sets in their order
    async findSession(userId: string, sessionId: string) {
        const session = await this.prisma.workoutSession.findFirst({
            // Filtering by owner here: someone else's session is "not found", like one that does not exist
            where: { id: sessionId, ownerId: userId },
            include: {
                sessionExercises: {
                    orderBy: { position: 'asc' },
                    include: {
                        exercise: { select: { id: true, name: true, category: true, measureType: true } },
                        sessionSets: { orderBy: { position: 'asc' } },
                    },
                },
            },
        });

        if (!session) throw new NotFoundException('Session not found');

        return session;
    }

    // Filled by the server when the front sends no title : "Workout" + the planned day, or today
    private defaultTitle(scheduledDate: Date | null): string {
        return `Workout ${TITLE_DATE_FORMAT.format(scheduledDate ?? new Date())}`;
    }
}
