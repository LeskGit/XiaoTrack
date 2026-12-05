import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateIf } from "class-validator";
import { SetTargetsDto } from "./set-targets.dto";
import type { UpdateSetPayload } from "@xiaotrack/contracts";

// Targets (PLANNED only) + what was actually done (IN_PROGRESS only); null clears a field
export class UpdateSetDto extends SetTargetsDto implements UpdateSetPayload {

    @IsOptional()
    @IsInt()
    @Min(0)
    actualReps?: number | null;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(9999.99)
    actualWeight?: number | null;

    @IsOptional()
    @IsInt()
    @Min(0)
    actualDuration?: number | null;

    @IsOptional()
    @IsInt()
    @Min(1)
    actualDistance?: number | null;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(10)
    rpe?: number | null;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    notes?: string | null;

    // true ticks the set (completedAt = now), false unticks it. null is refused
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    completed?: boolean;
}
