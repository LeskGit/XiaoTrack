import { IsEnum, IsInt, IsOptional, Min, ValidateIf } from "class-validator";
import { UserExerciseState } from "../../generated/prisma/enums";
import type { ExercisePreferencesPayload } from "@xiaotrack/contracts";



export class UpdatePreferencesDto implements ExercisePreferencesPayload {

    @IsOptional()
    @IsInt()
    @Min(0)
    defaultRestSeconds?: number | null;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(UserExerciseState)
    state?: UserExerciseState;
}