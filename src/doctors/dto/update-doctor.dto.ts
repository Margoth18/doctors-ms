import { PartialType } from "@nestjs/mapped-types";
import { IsString, IsUUID, IsOptional } from "class-validator";
import { CreateDoctorDto } from "./create-doctor.dto";

export class UpdateDoctorDto extends PartialType(CreateDoctorDto) {
    @IsString()
    @IsUUID('4', { message: 'El ID debe ser un UUID válido' })
    id: string;
}