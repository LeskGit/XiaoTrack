import { ArrayUnique, IsArray, IsUUID } from "class-validator";
import type { ReorderSessionExercisesPayload } from "@xiaotrack/contracts";

// Every exercise of the session, in the new order
export class ReorderSessionExercisesDto implements ReorderSessionExercisesPayload {
    
    @IsArray()
    @ArrayUnique()
    @IsUUID("all", { each: true })
    ids!: string[];
}