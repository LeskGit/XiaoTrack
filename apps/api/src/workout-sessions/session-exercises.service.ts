import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { SessionAccessService } from "./session-access.service";
import { AddSessionExerciseDto } from "./dto/add-session-exercise.dto";
import { SessionAction } from "./session-access.constants";
import { DEFAULT_REST_SECONDS, NO_PREFERENCES } from "../exercises/exercises.constants";
import { UserExerciseState } from "../generated/prisma/enums";
import { DEFAULT_SET_COUNT } from "./sessions.constants";
import { ReorderSessionExercisesDto } from "./dto/reorder-session-exercises.dto";
import { UpdateSessionExerciseDto } from "./dto/update-session-exercise.dto";
import { withSetViews } from "./session-set-view";
import type { SessionExerciseView } from "@xiaotrack/contracts";

// What the session screen needs for one exercise
const SESSION_EXERCISE_INCLUDE = {
    exercise: { select: { id: true, name: true, category: true, measureType: true }},
    sessionSets: { orderBy: { position: 'asc' }},
} as const;

@Injectable()
export class SessionExercisesService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly access: SessionAccessService,
    ) {}

    // Added at the end, with its empty sets, in one write
    async addExercise(userId: string, sessionId: string, dto: AddSessionExerciseDto): Promise<SessionExerciseView> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.EditInfo);

        // Provided or mine, with my preferences
        const exercise = await this.prisma.exercise.findFirst({
            where: { id: dto.exerciseId, OR: [{ ownerId: null }, { ownerId: userId }] },
            include: { userPreferences: {where: {userId: userId }, select: { state: true, defaultRestSeconds: true }}},
        });
        if (!exercise) throw new NotFoundException('Exercise not found');

        const preferences = exercise.userPreferences.at(0) ?? NO_PREFERENCES;
        if (preferences.state === UserExerciseState.ARCHIVED) throw new ConflictException('An archived exercise cannot be added to a session');

        const last = await this.prisma.sessionExercise.aggregate({
            where: { workoutSessionId: sessionId },
            _max: { position: true },
        })
        const setCount = dto.setCount ?? DEFAULT_SET_COUNT;

        const sessionExercise = await this.prisma.sessionExercise.create({
            data: {
                workoutSessionId: sessionId,
                exerciseId: exercise.id,
                position: (last._max.position ?? -1) + 1,
                restSeconds: preferences.defaultRestSeconds ?? DEFAULT_REST_SECONDS,
                 // The exercise and its sets are created together, or not at all
                sessionSets: {
                    createMany: {
                        data: Array.from({ length: setCount }, (_, index) => ({
                            position: index,
                            measureType: exercise.measureType,
                        })),
                    },
                },
            },
            include: SESSION_EXERCISE_INCLUDE,
        });

        return withSetViews(sessionExercise);
    }

    async reorderExercises(userId: string, sessionId: string, dto: ReorderSessionExercisesDto): Promise<void> {
        const session = await this.access.getOwnedSession(userId, sessionId);
        this.access.assertAllowed(session, SessionAction.EditInfo);

        const current = await this.prisma.sessionExercise.findMany({
            where: { workoutSessionId: sessionId },
            select: { id: true },
        })
        const currentIds = new Set(current.map(({ id }) => id));
        const sameExercises = dto.ids.length === currentIds.size && dto.ids.every((id) => currentIds.has(id));
        if (!sameExercises) throw new BadRequestException('The list must contain every exercise of the session, once');

        await this.prisma.$transaction(
            dto.ids.map((id, index) => this.prisma.sessionExercise.update({
                where: { id }, data: { position: index },
            })),
        );
    }

     // The rule depends on the fields sent: plan fields need PLANNED, done fields need IN_PROGRESS
    async updateExercise(userId: string, sessionExerciseId: string, dto: UpdateSessionExerciseDto): Promise<SessionExerciseView> {
        const { workoutSession } = await this.access.getOwnedSessionExercise(userId, sessionExerciseId);

        if (dto.restSeconds !== undefined || dto.instructions !== undefined) {
            this.access.assertAllowed(workoutSession, SessionAction.EditPlan);
        }
        if (dto.notes !== undefined || dto.status !== undefined) {
            this.access.assertAllowed(workoutSession, SessionAction.Record);
        }

        const sessionExercise = await this.prisma.sessionExercise.update({
            where: { id: sessionExerciseId },
            data: dto,
            include: SESSION_EXERCISE_INCLUDE,
        });

        return withSetViews(sessionExercise);
    }

    // PLANNED only: during the session, an exercise not done is SKIPPED, never deleted
    async removeExercise(userId: string, sessionExerciseId: string): Promise<void> {
        const { workoutSession } = await this.access.getOwnedSessionExercise(userId, sessionExerciseId);
        this.access.assertAllowed(workoutSession, SessionAction.EditPlan);

        await this.prisma.sessionExercise.delete({ where: { id: sessionExerciseId } });
    }

}