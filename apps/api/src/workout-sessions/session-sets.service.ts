import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SessionAccessService } from './session-access.service';
import { SessionAction } from './session-access.constants';
import type { SessionSetView } from '@xiaotrack/contracts';
import { toSetView } from './session-set-view';
import type { MeasureType } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';
import type { SetTargetsDto } from './dto/set-targets.dto';
import type { UpdateSetDto } from './dto/update-set.dto';

const TARGET_FIELDS = ['targetReps', 'targetRepsMax', 'targetWeight', 'targetDuration', 'targetDistance'] as const;
const DONE_FIELDS = ['actualReps', 'actualWeight', 'actualDuration', 'actualDistance', 'rpe', 'notes', 'completed'] as const;

const MEASURE_FIELDS = [
    'targetReps', 'targetRepsMax', 'targetWeight', 'targetDuration', 'targetDistance',
    'actualReps', 'actualWeight', 'actualDuration', 'actualDistance',
] as const;
type MeasureField = typeof MEASURE_FIELDS[number];

// The columns each profile accepts: the same rule as the CHECK constraint of the migration
const PROFILE_FIELDS: Record<MeasureType, readonly MeasureField[]> = {
    REPS_WEIGHT: ['targetReps', 'targetRepsMax', 'targetWeight', 'actualReps', 'actualWeight'],
    DURATION_DISTANCE: ['targetDuration', 'targetDistance', 'actualDuration', 'actualDistance'],
};

@Injectable()
export class SessionSetsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly access: SessionAccessService,
    ) {}

    // At the end of the exercise. During the session: no targets, so targets need PLANNED
    async addSet(userId: string, sessionExerciseId: string, dto: SetTargetsDto): Promise<SessionSetView> {
        const { workoutSession, exercise } = await this.access.getOwnedSessionExercise(userId, sessionExerciseId);
        this.access.assertAllowed(workoutSession, SessionAction.EditInfo);
        if (TARGET_FIELDS.some((field) => dto[field] !== undefined)) {
            this.access.assertAllowed(workoutSession, SessionAction.EditPlan);
        }
        this.assertMatchesProfile(exercise.measureType, dto);
        this.assertRepsRange(dto.targetReps ?? null, dto.targetRepsMax ?? null);

        const last = await this.prisma.sessionSet.aggregate({
            where: { sessionExerciseId },
            _max: { position: true },
        });

        const set = await this.prisma.sessionSet.create({
            data: {
                ...dto,
                sessionExerciseId,
                position: (last._max.position ?? -1) + 1,
                measureType: exercise.measureType,
            },
        });

        return toSetView(set);
    }

    async updateSet(userId: string, setId: string, dto: UpdateSetDto): Promise<SessionSetView> {
        const { sessionExercise, ...set } = await this.access.getOwnedSet(userId, setId);
        const session = sessionExercise.workoutSession;

        // Targets are frozen at Start, the actual values only exist during the session (§4.4)
        if (TARGET_FIELDS.some((field) => dto[field] !== undefined)) {
            this.access.assertAllowed(session, SessionAction.EditPlan);
        }
        if (DONE_FIELDS.some((field) => dto[field] !== undefined)) {
            this.access.assertAllowed(session, SessionAction.Record);
        }
        this.assertMatchesProfile(set.measureType, dto);
        // Checked on the merged values: the front may send only one end of the range
        this.assertRepsRange(
            dto.targetReps === undefined ? set.targetReps : dto.targetReps,
            dto.targetRepsMax === undefined ? set.targetRepsMax : dto.targetRepsMax,
        );

        const { completed, ...fields } = dto;
        const data: Prisma.SessionSetUpdateInput = { ...fields };

        if (completed === true) {
            data.completedAt = new Date();
            // Ticking copies the target into every actual field left empty
            data.actualReps = (fields.actualReps === undefined ? set.actualReps : fields.actualReps) ?? set.targetReps;
            data.actualWeight = (fields.actualWeight === undefined ? set.actualWeight : fields.actualWeight) ?? set.targetWeight;
            data.actualDuration = (fields.actualDuration === undefined ? set.actualDuration : fields.actualDuration) ?? set.targetDuration;
            data.actualDistance = (fields.actualDistance === undefined ? set.actualDistance : fields.actualDistance) ?? set.targetDistance;
        }
        // Unticking keeps what was typed
        if (completed === false) data.completedAt = null;

        const updated = await this.prisma.sessionSet.update({ where: { id: setId }, data });

        return toSetView(updated);
    }

    // PLANNED only: during the session, a set not done is just left unticked
    async removeSet(userId: string, setId: string): Promise<void> {
        const { sessionExercise } = await this.access.getOwnedSet(userId, setId);
        this.access.assertAllowed(sessionExercise.workoutSession, SessionAction.EditPlan);

        await this.prisma.sessionSet.delete({ where: { id: setId } });
    }

    // 400 for a value outside the profile (a distance on a bench press). null is fine: it clears an empty column
    private assertMatchesProfile(measureType: MeasureType, dto: Partial<Record<MeasureField, number | null>>): void {
        const allowed = PROFILE_FIELDS[measureType];
        const wrong = MEASURE_FIELDS.filter(
            (field) => dto[field] !== undefined && dto[field] !== null && !allowed.includes(field),
        );

        if (wrong.length > 0) {
            throw new BadRequestException(`Not part of a ${measureType} set: ${wrong.join(', ')}`);
        }
    }

    // A range needs a low end, and its high end is strictly greater ("6 to 6" is written "6")
    private assertRepsRange(targetReps: number | null, targetRepsMax: number | null): void {
        if (targetRepsMax !== null && (targetReps === null || targetRepsMax <= targetReps)) {
            throw new BadRequestException('targetRepsMax needs a targetReps strictly below it');
        }
    }
}
