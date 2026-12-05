// Compile-time guard, no runtime code: the API uses Prisma's enums, the web uses the ones in
// @xiaotrack/contracts. If schema.prisma gains, loses or renames a value, `nest build` fails here
// until packages/contracts/src/workouts/enums.ts is updated to match.
import type * as Contracts from '@xiaotrack/contracts';
import type * as Prisma from './generated/prisma/enums';

// true only if A and B are the same type. The brackets stop the check from distributing over
// unions, so 'A' | 'B' is not taken as equal to 'A'.
type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;

export type EnumsMatchContracts = [
    Assert<Equal<Prisma.SessionStatus, Contracts.SessionStatus>>,
    Assert<Equal<Prisma.SessionExerciseStatus, Contracts.SessionExerciseStatus>>,
    Assert<Equal<Prisma.MeasureType, Contracts.MeasureType>>,
    Assert<Equal<Prisma.ExerciseCategory, Contracts.ExerciseCategory>>,
    Assert<Equal<Prisma.UserExerciseState, Contracts.UserExerciseState>>,
];
