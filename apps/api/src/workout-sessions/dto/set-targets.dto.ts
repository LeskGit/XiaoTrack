import { IsInt, IsNumber, IsOptional, Max, Min } from "class-validator";
import type { SetTargetsPayload } from "@xiaotrack/contracts";

// Every field optional; null clears it
export class SetTargetsDto implements SetTargetsPayload {

    @IsOptional()
    @IsInt()
    @Min(1)
    targetReps?: number | null;

    // Range: strictly above targetReps (checked by the service, and by a CHECK in the database)
    @IsOptional()
    @IsInt()
    @Min(1)
    targetRepsMax?: number | null;

    // kg, 0 = bodyweight
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(9999.99)
    targetWeight?: number | null;

    // seconds
    @IsOptional()
    @IsInt()
    @Min(0)
    targetDuration?: number | null;

    // meters; null when distance does not apply, never 0
    @IsOptional()
    @IsInt()
    @Min(1)
    targetDistance?: number | null;
}
