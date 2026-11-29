import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { WorkoutSession } from "../generated/prisma/client";
import { SessionStatus } from "../generated/prisma/enums";
import { ALLOWED_STATUSES, SessionAction } from "./session-access.constants";

@Injectable()
export class SessionAccessService {
    constructor(private readonly prisma: PrismaService) {}

    // Same 404 for "does not exist" and "someone else's": never reveal another user's session
    async getOwnedSession(userId: string, sessionId: string): Promise<WorkoutSession> {
        const session = await this.prisma.workoutSession.findFirst({
            where: { id: sessionId, ownerId: userId },
        });

        if (!session) throw new NotFoundException("Session not found");

        return session;
    }

    async getOwnedSessionExercise(userId: string, sessionExerciseId: string) {
        const sessionExercise = await this.prisma.sessionExercise.findFirst({
            where: { id: sessionExerciseId, workoutSession: { ownerId: userId }},
            include: { workoutSession: true, exercise: { select: { measureType: true } } },
        })

        if (!sessionExercise) throw new NotFoundException("Session exercise not found");

        return sessionExercise;
    }

    // The set with its exercise and session. 404 if the session is not mine
    async getOwnedSet(userId: string, setId: string) {
        const set = await this.prisma.sessionSet.findFirst({
            where: { id: setId, sessionExercise: { workoutSession: { ownerId: userId } } },
            include: { sessionExercise: { include: { workoutSession: true } } },
        });

        if (!set) throw new NotFoundException("Set not found");

        return set;
    }

    assertAllowed(session: WorkoutSession, action: SessionAction): void {
        if (!ALLOWED_STATUSES[action].includes(session.status)) {
            throw new ConflictException(`Action "${action}" is not allowed while the session is ${session.status}`)
        }
    }

    // Start and Reopen: only one session IN_PROGRESS per user (cadrage §4.1)
    async assertNoOtherInProgress(userId: string, sessionId: string): Promise<void> {
        const other = await this.prisma.workoutSession.findFirst({
            where: { ownerId: userId, status: SessionStatus.IN_PROGRESS, id: { not: sessionId } },
            select: { id: true },
        });

        if (other) throw new ConflictException("Another session is already in progress");
    }
}