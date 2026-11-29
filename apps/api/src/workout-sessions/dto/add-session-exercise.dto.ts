import { IsInt, IsOptional, IsUUID, Max, Min } from "class-validator";


export class AddSessionExerciseDto {

    @IsUUID()
    exerciseId!: string;

    // DEFAULT_SET_COUNT when absent
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(20)
    setCount?: number;
}