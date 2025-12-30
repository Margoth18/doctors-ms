import { IsBoolean, IsEmail, IsOptional, IsString, MinLength, Matches, IsNotEmpty } from "class-validator";

export class CreateDoctorDto {
    
    @IsString()
    @IsNotEmpty({ message: 'El DNI es requerido' })
    @MinLength(8, { message: 'El DNI debe tener al menos 8 caracteres' })
    @Matches(/^[0-9]+$/, { message: 'El DNI solo debe contener números' })
    dni: string;

    @IsString()
    @IsNotEmpty({ message: 'El nombre completo es requerido' })
    @MinLength(5, { message: 'El nombre completo debe tener al menos 5 caracteres' })
    full_name: string;

    @IsString()
    @IsNotEmpty({ message: 'La especialidad es requerida' })
    specialty: string;

    @IsEmail()
    @IsNotEmpty({ message: 'El email es requerido' })
    email: string;

    @IsBoolean()
    @IsOptional()
    active?: boolean;
}
