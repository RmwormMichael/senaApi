const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

const seedUsers = async () => {
    try {
        console.log('🌱 Creando usuarios de prueba...');

        // Usuarios de prueba
        const users = [
            {
                IdRol: 1, // Administrador
                NombreCompleto: 'Admin User',
                Documento: '1000000001',
                Correo: 'admin@sena.edu.co',
                Telefono: '3001234567',
                Contrasena: 'password123'
            },
            {
                IdRol: 2, // Instructor
                NombreCompleto: 'María García',
                Documento: '1000000002',
                Correo: 'instructor@sena.edu.co',
                Telefono: '3001234568',
                Contrasena: 'password123'
            },
            {
                IdRol: 3, // Aprendiz
                NombreCompleto: 'Juan Pérez',
                Documento: '1000000003',
                Correo: 'estudiante@sena.edu.co',
                Telefono: '3001234569',
                Contrasena: 'password123'
            },
            {
                IdRol: 5, // Vigilante
                NombreCompleto: 'Carlos López',
                Documento: '1000000004',
                Correo: 'guardia@sena.edu.co',
                Telefono: '3001234570',
                Contrasena: 'password123'
            }
        ];

        for (const user of users) {
            // Verificar si el usuario ya existe
            const [existing] = await pool.execute(
                'SELECT IdUsuario FROM Usuario WHERE Correo = ?',
                [user.Correo]
            );

            if (existing.length === 0) {
                // Encriptar contraseña
                const hashedPassword = await bcrypt.hash(user.Contrasena, 10);
                
                await pool.execute(
                    `INSERT INTO Usuario (
                        IdRol, NombreCompleto, Documento, Correo, Telefono, Contrasena
                    ) VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        user.IdRol,
                        user.NombreCompleto,
                        user.Documento,
                        user.Correo,
                        user.Telefono,
                        hashedPassword
                    ]
                );
                console.log(`✅ Usuario creado: ${user.Correo}`);
            } else {
                console.log(`⚠️ Usuario ya existe: ${user.Correo}`);
            }
        }

        console.log('🎉 Usuarios de prueba creados exitosamente');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creando usuarios:', error);
        process.exit(1);
    }
};

seedUsers();