import { OmitType, PartialType } from "@nestjs/mapped-types";
import { CreateSessionDto } from "./create-session.dto";
import { IsDateString, IsOptional, Matches } from "class-validator";
import type { UpdateSessionPayload } from "@xiaotrack/contracts";


export class UpdateSessionDto extends PartialType(
    OmitType(CreateSessionDto, ["scheduledDate"] as const),
    { skipNullProperties: false },
) implements UpdateSessionPayload {

    @IsOptional()
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    @IsDateString({ strict: true })
    scheduledDate?: string | null;
}