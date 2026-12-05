import { Transform } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import type { FinishSessionPayload } from "@xiaotrack/contracts";

// Both optional: the end screen can be skipped
export class FinishSessionDto implements FinishSessionPayload {
    
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(10)
    feeling?: number;

    @Transform(({ value }: { value: unknown }) => {
        if (typeof value !== 'string') return value;
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed;
    })
    @IsOptional()
    @IsString()
    @MaxLength(2000)
    notes?: string;
}
