import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, ValidateIf } from "class-validator";
import { SessionExerciseStatus } from "../../generated/prisma/enums";
import type { UpdateSessionExercisePayload } from "@xiaotrack/contracts";

export class UpdateSessionExerciseDto implements UpdateSessionExercisePayload {
    
    // Plan (PLANNED only)
    @ValidateIf((_, value) => value !== undefined)
    @IsInt()
    @Min(0)
    restSeconds?: number;

    // null clears it
    @IsOptional()
    @IsString()
    @MaxLength(500)
    instructions?: string | null;

    // Done (IN_PROGRESS only). Conclusion; null clears it
    @IsOptional()
    @IsString()
    @MaxLength(2000)
    notes?: string | null;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(SessionExerciseStatus)
    status?: SessionExerciseStatus;
}