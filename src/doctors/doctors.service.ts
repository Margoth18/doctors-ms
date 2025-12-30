// doctors-ms/src/doctors/doctors.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class DoctorsService {

    constructor(private readonly prisma: PrismaService) { }

    // RF-D3: Listar doctores por especialidad
    async findBySpecialty(specialty: string) {
        try {
            return await this.prisma.doctor.findMany({
                where: { 
                    specialty,
                    active: true // Solo doctores activos por defecto
                }
            });
        } catch (error) {
            throw new RpcException({
                status: 500,
                message: `Error al buscar doctores por especialidad: ${error.message}`
            });
        }
    }

    // Listar todos los doctores
    async findAll() {
        try {
            return await this.prisma.doctor.findMany({
                where: { active: true } // Solo activos por defecto
            });
        } catch (error) {
            throw new RpcException({
                status: 500,
                message: `Error al obtener doctores: ${error.message}`
            });
        }
    }

    // RF-D1: Registrar un doctor
    async create(createDoctorDto: CreateDoctorDto) {
        try {
            // Validar que el DNI no exista
            const existingDoctor = await this.prisma.doctor.findUnique({
                where: { dni: createDoctorDto.dni }
            });

            if (existingDoctor) {
                throw new RpcException({
                    status: 409,
                    message: `El doctor con DNI ${createDoctorDto.dni} ya está registrado`
                });
            }

            // Validar que el email no exista
            const existingEmail = await this.prisma.doctor.findUnique({
                where: { email: createDoctorDto.email }
            });

            if (existingEmail) {
                throw new RpcException({
                    status: 409,
                    message: `El email ${createDoctorDto.email} ya está registrado`
                });
            }

            // Crear el doctor
            return await this.prisma.doctor.create({ 
                data: {
                    ...createDoctorDto,
                    active: createDoctorDto.active !== undefined ? createDoctorDto.active : true
                }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            // Manejar errores de Prisma
            if (error?.code === 'P2002') {
                const field = error.meta?.target?.[0];
                throw new RpcException({
                    status: 409,
                    message: `El ${field === 'dni' ? 'DNI' : 'email'} ya está registrado`
                });
            }

            throw new RpcException({
                status: 500,
                message: `Error al crear doctor: ${error.message}`
            });
        }
    }

    // RF-D2: Consultar doctor por ID
    async findOne(id: string) {
        try {
            const doctor = await this.prisma.doctor.findUnique({ 
                where: { id } 
            });

            if (!doctor) {
                throw new RpcException({
                    status: 404,
                    message: `Doctor con ID ${id} no encontrado`
                });
            }

            return doctor;

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al buscar doctor: ${error.message}`
            });
        }
    }

    // RF-D4: Actualizar información del doctor
    async update(updateDoctorDto: UpdateDoctorDto) {
        const { id, ...data } = updateDoctorDto;

        try {
            // Verificar que el doctor existe
            await this.findOne(id);

            // Si se envía email, verificar que no esté en uso por otro doctor
            if (data.email) {
                const existingEmail = await this.prisma.doctor.findFirst({
                    where: { 
                        email: data.email,
                        id: { not: id } // Excluir el doctor actual
                    }
                });

                if (existingEmail) {
                    throw new RpcException({
                        status: 409,
                        message: `El email ${data.email} ya está registrado por otro doctor`
                    });
                }
            }

            // Actualizar el doctor
            return await this.prisma.doctor.update({
                where: { id },
                data
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            if (error?.code === 'P2025') {
                throw new RpcException({
                    status: 404,
                    message: `Doctor con ID ${id} no encontrado`
                });
            }

            if (error?.code === 'P2002') {
                throw new RpcException({
                    status: 409,
                    message: 'El email ya está registrado'
                });
            }

            throw new RpcException({
                status: 500,
                message: `Error al actualizar doctor: ${error.message}`
            });
        }
    }

    // RF-D5: Desactivar doctor (no eliminar físicamente)
    async deactivate(id: string) {
        try {
            // Verificar que el doctor existe
            const doctor = await this.findOne(id);

            if (!doctor.active) {
                throw new RpcException({
                    status: 400,
                    message: `El doctor con ID ${id} ya está desactivado`
                });
            }

            // Desactivar (soft delete)
            return await this.prisma.doctor.update({
                where: { id },
                data: { active: false }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al desactivar doctor: ${error.message}`
            });
        }
    }

    // Método adicional: Reactivar doctor
    async activate(id: string) {
        try {
            // Verificar que el doctor existe
            const doctor = await this.findOne(id);

            if (doctor.active) {
                throw new RpcException({
                    status: 400,
                    message: `El doctor con ID ${id} ya está activo`
                });
            }

            // Reactivar
            return await this.prisma.doctor.update({
                where: { id },
                data: { active: true }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al activar doctor: ${error.message}`
            });
        }
    }

    // Método adicional para validaciones de Appointments-MS
    async checkActive(id: string): Promise<boolean> {
        try {
            const doctor = await this.prisma.doctor.findUnique({
                where: { id },
                select: { active: true }
            });

            return doctor?.active || false;
        } catch (error) {
            throw new RpcException({
                status: 500,
                message: `Error al verificar estado del doctor: ${error.message}`
            });
        }
    }
}
