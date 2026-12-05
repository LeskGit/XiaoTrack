import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ExerciseView } from '@xiaotrack/contracts';
import type { ExercisePreferences } from './exercise-preferences.type';
import type { Exercise } from '../generated/prisma/client';
import type { CreateExerciseDto } from './dto/create-exercise.dto';
import { DEFAULT_REST_SECONDS, NO_PREFERENCES } from './exercises.constants';
import type { UpdateExerciseDto } from './dto/update-exercise.dto';
import type { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class ExercisesService {
    constructor(private readonly prisma: PrismaService) {}

    async findAll(userId: string): Promise<ExerciseView[]> {
        const exercises = await this.prisma.exercise.findMany({
            // Never another user's personal exercises
            where: { OR: [{ ownerId: null }, { ownerId: userId }] },
            include: {
            userPreferences: { where: { userId }, select: {state: true, defaultRestSeconds: true} },
            },
            orderBy: { name: 'asc' },
        });

        return exercises.map(({ userPreferences, ...exercise }) =>
            this.toView(exercise, userId, userPreferences.at(0) ?? NO_PREFERENCES),
        );
    }

    async createExercise(userId: string, exerciseDto: CreateExerciseDto): Promise<ExerciseView> {
        const exercise = await this.prisma.exercise.create({
            data: { ...exerciseDto, ownerId: userId },
        });
        return this.toView(exercise, userId, NO_PREFERENCES);
    }

    async updateExercise(userId: string, exerciseId: string, exerciseDto: UpdateExerciseDto): Promise<ExerciseView> {
        const exercise = await this.prisma.exercise.findUnique({
            where: { id: exerciseId },
            include: { _count: { select: { sessionExercises: true }}}
        });

        // Same 404 for "does not exist" and "someone else's": never reveal another user's exercise
        if (!exercise) throw new NotFoundException('Exercise not found');
        if (exercise.ownerId === null) throw new ForbiddenException('Provided exercises cannot be edited');
        if (exercise.ownerId !== userId) throw new NotFoundException('Exercise not found');

        // The measure profile is frozen once the exercise has been used in a session
        const changesProfile = exerciseDto.measureType !== undefined && exerciseDto.measureType !== exercise.measureType;
        if (changesProfile && exercise._count.sessionExercises > 0) {
            throw new ConflictException('The measure type of an exercise used in a session cannot change');
        }

        const { userPreferences, ...updated } = await this.prisma.exercise.update({
            where: { id: exerciseId },
            data: exerciseDto,
            include: {
                userPreferences: { where: { userId }, select: { state: true, defaultRestSeconds: true }}
            },
        });

        return this.toView(updated, userId, userPreferences.at(0) ?? NO_PREFERENCES);
    }

    async updatePreferences(userId: string, exerciseId: string, dto: UpdatePreferencesDto): Promise<ExerciseView> {
        // Provided or mine: never someone else's personal exercise
        const exercise = await this.prisma.exercise.findFirst({
            where: { id: exerciseId, OR: [{ ownerId: null }, { ownerId: userId }] },
        });

        if (!exercise) throw new NotFoundException('Exercise not found');

        // Creates the row the first time a preference is set, updates it afterwards
        const preferences = await this.prisma.userExercise.upsert({
            where: { userId_exerciseId: { userId, exerciseId } },
            create: { ...dto, userId, exerciseId },
            update: dto,
            select: { state: true, defaultRestSeconds: true },
        });

        return this.toView(exercise, userId, preferences);
    }

    private toView({ slug, ownerId, ...exercise }: Exercise, userId: string, preferences: ExercisePreferences): ExerciseView {
        void slug;
        return { ...exercise, isOwn: ownerId === userId, state: preferences.state, defaultRestSeconds: preferences.defaultRestSeconds ?? DEFAULT_REST_SECONDS};
    }
}
