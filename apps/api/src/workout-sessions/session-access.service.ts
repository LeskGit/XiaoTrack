import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { WorkoutSession } from "../generated/prisma/client";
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

    assertAllowed(session: WorkoutSession, action: SessionAction): void {
        if (!ALLOWED_STATUSES[action].includes(session.status)) {
            throw new ConflictException(`Action "${action}" is not allowed while the session is ${session.status}`)
        }
    }
}