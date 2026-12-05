import { Transform } from "class-transformer";
import { IsDateString, IsOptional, IsString, Matches, MaxLength } from "class-validator";
import type { CreateSessionPayload } from "@xiaotrack/contracts";


export class CreateSessionDto implements CreateSessionPayload {

    @Transform(({ value }: { value: unknown }) => {
        if (typeof value !== 'string') return value;
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed;
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    title?: string
    
    @IsOptional()
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    @IsDateString({ strict: true })
    scheduledDate?: string
}