import { ArrayUnique, IsArray, IsUUID } from "class-validator";

// Every exercise of the session, in the new order
export class ReorderSessionExercisesDto {
    
    @IsArray()
    @ArrayUnique()
    @IsUUID("all", { each: true })
    ids!: string[];
}