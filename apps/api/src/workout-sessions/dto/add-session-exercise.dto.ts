import { IsInt, IsOptional, IsUUID, Max, Min } from "class-validator";
import type { AddSessionExercisePayload } from "@xiaotrack/contracts";


export class AddSessionExerciseDto implements AddSessionExercisePayload {

    @IsUUID()
    exerciseId!: string;

    // DEFAULT_SET_COUNT when absent
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(20)
    setCount?: number;
}