import { Controller } from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';

@Controller('doctors')
export class DoctorsController {
    
    constructor(private readonly doctorsService: DoctorsService) { }

    // RF-D1: Registrar un doctor
    @MessagePattern({ cmd: 'doctors.create' })
    create(@Payload() createDoctorDto: CreateDoctorDto) {
        return this.doctorsService.create(createDoctorDto);
    }

    // RF-D2: Consultar doctor por ID
    @MessagePattern({ cmd: 'doctors.findOne' })
    findOne(@Payload('id') id: string) {
        return this.doctorsService.findOne(id);
    }

    // RF-D3: Listar doctores por especialidad
    @MessagePattern({ cmd: 'doctors.findBySpecialty' })
    findBySpecialty(@Payload('specialty') specialty: string) {
        return this.doctorsService.findBySpecialty(specialty);
    }

    // Listar todos los doctores
    @MessagePattern({ cmd: 'doctors.findAll' })
    findAll() {
        return this.doctorsService.findAll();
    }

    // RF-D4: Actualizar información del doctor
    @MessagePattern({ cmd: 'doctors.update' })
    update(@Payload() updateDoctorDto: UpdateDoctorDto) {
        return this.doctorsService.update(updateDoctorDto);
    }

    // RF-D5: Desactivar doctor (no eliminar físicamente)
    @MessagePattern({ cmd: 'doctors.deactivate' })
    deactivate(@Payload('id') id: string) {
        return this.doctorsService.deactivate(id);
    }

    // Método adicional: Reactivar doctor
    @MessagePattern({ cmd: 'doctors.activate' })
    activate(@Payload('id') id: string) {
        return this.doctorsService.activate(id);
    }

    // Método adicional: Verificar si doctor existe y está activo
    @MessagePattern({ cmd: 'doctors.checkActive' })
    checkActive(@Payload('id') id: string) {
        return this.doctorsService.checkActive(id);
    }
}
