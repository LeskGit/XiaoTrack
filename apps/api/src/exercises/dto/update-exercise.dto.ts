import { PartialType } from "@nestjs/mapped-types";
import { CreateExerciseDto } from "./create-exercise.dto";
import type { UpdateExercisePayload } from "@xiaotrack/contracts";



export class UpdateExerciseDto extends PartialType(CreateExerciseDto, {skipNullProperties: false}) implements UpdateExercisePayload {}