import { ClientProxy, ClientProxyFactory, Transport } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";

const main = async () => {
    const client: ClientProxy = ClientProxyFactory.create({
        transport: Transport.NATS,
        options: {
            servers: ['nats://localhost:4222'],
        }
    });

    try {
        // RF-P1: Registrar paciente
        const crearPaciente = await firstValueFrom(client.send(
            { cmd: 'patients.create' },
            {
                dni: '78451236',
                full_name: 'María López Sánchez',
                sex: 'F',
                email: 'maria.lopez@gmail.com'
            }
        ));
        console.log('PACIENTE CREADO:', crearPaciente);

        // RF-P2: Consultar paciente por ID
        const pacienteId = crearPaciente.id;
        const buscarPaciente = await firstValueFrom(client.send(
            { cmd: 'patients.findOne' },
            { id: pacienteId }
        ));
        console.log('PACIENTE ENCONTRADO:', buscarPaciente);

        // RF-P3: Listar pacientes
        const listarPacientes = await firstValueFrom(client.send(
            { cmd: 'patients.findAll' },
            {}
        ));
        console.log('LISTA DE PACIENTES:', listarPacientes);

        // RF-P4: Actualizar paciente
        const actualizarPaciente = await firstValueFrom(client.send(
            { cmd: 'patients.update' },
            { id: pacienteId, email: 'maria.nueva@gmail.com' }
        ));
        console.log('PACIENTE ACTUALIZADO:', actualizarPaciente);

        // RF-P5: Desactivar paciente
        const desactivarPaciente = await firstValueFrom(client.send(
            { cmd: 'patients.deactivate' },
            { id: pacienteId }
        ));
        console.log('PACIENTE DESACTIVADO:', desactivarPaciente);

    } catch (error) {
        console.error('Error en pruebas Patients-MS:', error);
    } finally {
        client.close();
    }
};

main();