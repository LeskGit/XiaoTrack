import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateSessionDto } from './dto/create-session.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { WorkoutSession } from '../generated/prisma/client';
import { TITLE_DATE_FORMAT } from './sessions.constants';
import { SessionAccessService } from './session-access.service';
import { SessionAction } from './session-access.constants';
import type { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class WorkoutSessionsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly access: SessionAccessService,
    ) {}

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

    // Title and date only; the title is not regenerated when the date changes
    async updateSession(userId: string, sessionId: string, dto: UpdateSessionDto): Promise<WorkoutSession> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.EditInfo);

        return this.prisma.workoutSession.update({
            where: { ownerId: userId, id: sessionId },
            // scheduledDate: string → Date, null → cleared, undefined → untouched
            data: { title: dto.title, scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : dto.scheduledDate },
        });
    }

    // Its exercises and sets go with it (onDelete: Cascade in the schema)
    async deleteSession(userId: string, sessionId: string): Promise<void> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.DeleteSession);

        await this.prisma.workoutSession.delete({
            where: { ownerId: userId, id: sessionId },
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
