import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import type { CreateSessionDto } from './dto/create-session.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { SessionDetail, SessionSummary, SessionView } from '@xiaotrack/contracts';
import { SESSION_OMIT, TITLE_DATE_FORMAT } from './sessions.constants';
import { SessionAccessService } from './session-access.service';
import { OTHER_SESSION_IN_PROGRESS, SessionAction } from './session-access.constants';
import type { UpdateSessionDto } from './dto/update-session.dto';
import type { FinishSessionDto } from './dto/finish-session.dto';
import { SessionExerciseStatus, SessionStatus } from '../generated/prisma/enums';
import { withSetViews } from './session-set-view';

@Injectable()
export class WorkoutSessionsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly access: SessionAccessService,
    ) {}

    async createSession(userId: string, dto: CreateSessionDto): Promise<SessionView> {
        const scheduledDate = dto.scheduledDate ? new Date(dto.scheduledDate) : null;

        return this.prisma.workoutSession.create({
            data: {
                title: dto.title ?? this.defaultTitle(scheduledDate),
                scheduledDate,
                ownerId: userId,
            },
            omit: SESSION_OMIT,
        });
    }

    // Title and date only; the title is not regenerated when the date changes
    async updateSession(userId: string, sessionId: string, dto: UpdateSessionDto): Promise<SessionView> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.EditInfo);

        return this.prisma.workoutSession.update({
            where: { ownerId: userId, id: sessionId },
            // scheduledDate: string → Date, null → cleared, undefined → untouched
            data: { title: dto.title, scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : dto.scheduledDate },
            omit: SESSION_OMIT,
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

    async startSession(userId: string, sessionId: string): Promise<SessionView> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.Start);
        await this.access.assertNoOtherInProgress(userId, sessionId);

        return this.setInProgress(sessionId, { startedAt: new Date() });
    }

    // PENDING exercises become SKIPPED; endedAt is only set the first time (a Reopen keeps it)
    async finishSession(userId: string, sessionId: string, dto: FinishSessionDto): Promise<SessionView> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.Finish);

        // Both writes or neither
        const [, finished] = await this.prisma.$transaction([
            this.prisma.sessionExercise.updateMany({
                where: { workoutSessionId: sessionId, status: SessionExerciseStatus.PENDING },
                data: { status: SessionExerciseStatus.SKIPPED },
            }),
            this.prisma.workoutSession.update({
                where: { id: sessionId },
                data: {
                    status: SessionStatus.DONE,
                    endedAt: session.endedAt ?? new Date(),
                    feeling: dto.feeling,
                    notes: dto.notes,
                },
                omit: SESSION_OMIT,
            }),
        ]);

        return finished;
    }

    // Fixing a mistake is not training: startedAt and endedAt stay as they are
    async reopenSession(userId: string, sessionId: string): Promise<SessionView> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.Reopen);
        await this.access.assertNoOtherInProgress(userId, sessionId);

        return this.setInProgress(sessionId, {});
    }

    // The history list: one summary per session, not its exercises and sets (GET /sessions/:id has those)
    async findSessions(userId: string): Promise<SessionSummary[]> {
        const sessions = await this.prisma.workoutSession.findMany({
            where: { ownerId: userId },
            omit: SESSION_OMIT,
            include: { _count: { select: { sessionExercises: true } } },
            // Undated drafts first, then the most recent day; same day (or both undated): newest first
            orderBy: [
                { scheduledDate: { sort: 'desc', nulls: 'first' } },
                { createdAt: 'desc' },
            ],
        });

        // Prisma's _count shape stays on the server: the front gets a plain exerciseCount
        return sessions.map(({ _count, ...session }) => ({ ...session, exerciseCount: _count.sessionExercises }));
    }

    // One session with everything the session screen needs, exercises and sets in their order
    async findSession(userId: string, sessionId: string): Promise<SessionDetail> {
        const session = await this.prisma.workoutSession.findFirst({
            // Filtering by owner here: someone else's session is "not found", like one that does not exist
            where: { id: sessionId, ownerId: userId },
            omit: SESSION_OMIT,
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

        return { ...session, sessionExercises: session.sessionExercises.map(withSetViews) };
    }

    // Start and Reopen. The check before this gives the usual 409; the unique index catches
    // two requests that passed it at the same moment
    private async setInProgress(sessionId: string, data: Prisma.WorkoutSessionUpdateInput): Promise<SessionView> {
        try {
            // `return await`: without the await, the rejection would escape this try/catch
            return await this.prisma.workoutSession.update({
                where: { id: sessionId },
                data: { ...data, status: SessionStatus.IN_PROGRESS },
                omit: SESSION_OMIT,
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException(OTHER_SESSION_IN_PROGRESS);
            }
            throw error;
        }
    }

    // Filled by the server when the front sends no title : "Workout" + the planned day, or today
    private defaultTitle(scheduledDate: Date | null): string {
        return `Workout ${TITLE_DATE_FORMAT.format(scheduledDate ?? new Date())}`;
    }
}
