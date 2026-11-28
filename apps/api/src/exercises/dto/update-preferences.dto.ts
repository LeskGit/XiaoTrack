import { IsEnum, IsInt, IsOptional, Min, ValidateIf } from "class-validator";
import { UserExerciseState } from "../../generated/prisma/enums";



export class UpdatePreferencesDto {

    @IsOptional()
    @IsInt()
    @Min(0)
    defaultRestSeconds?: number | null;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(UserExerciseState)
    state?: UserExerciseState;
}