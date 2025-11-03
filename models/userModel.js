const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class UserModel {
    
    // Obtener todos los usuarios
    static async getAllUsers() {
        try {
            const [rows] = await pool.execute(`
                SELECT u.*, r.NombreRol 
                FROM Usuario u 
                INNER JOIN Rol r ON u.IdRol = r.IdRol 
                WHERE u.Estado = 'activo'
                ORDER BY u.FechaRegistro DESC
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener usuario por ID
    static async getUserById(id) {
        try {
            const [rows] = await pool.execute(`
                SELECT u.*, r.NombreRol 
                FROM Usuario u 
                INNER JOIN Rol r ON u.IdRol = r.IdRol 
                WHERE u.IdUsuario = ? AND u.Estado = 'activo'
            `, [id]);
            
            return rows[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Obtener usuario por email
    static async getUserByEmail(email) {
        try {
            const [rows] = await pool.execute(`
                SELECT u.*, r.NombreRol 
                FROM Usuario u 
                INNER JOIN Rol r ON u.IdRol = r.IdRol 
                WHERE u.Correo = ? AND u.Estado = 'activo'
            `, [email]);
            
            return rows[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Crear nuevo usuario
    static async createUser(userData) {
        const {
            IdRol,
            NombreCompleto,
            Documento,
            Correo,
            Telefono,
            Contrasena,
            FotoPerfil = null,
            Tema = 'claro',
            Idioma = 'es'
        } = userData;

        try {
            // Encriptar contraseña
            const hashedPassword = await bcrypt.hash(Contrasena, 10);

            const [result] = await pool.execute(`
                INSERT INTO Usuario (
                    IdRol, NombreCompleto, Documento, Correo, Telefono, 
                    Contrasena, FotoPerfil, Tema, Idioma
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                IdRol, NombreCompleto, Documento, Correo, Telefono,
                hashedPassword, FotoPerfil, Tema, Idioma
            ]);

            return result.insertId;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar usuario
    static async updateUser(id, userData) {
        const {
            IdRol,
            NombreCompleto,
            Documento,
            Correo,
            Telefono,
            FotoPerfil,
            Tema,
            Idioma
        } = userData;

        try {
            const [result] = await pool.execute(`
                UPDATE Usuario 
                SET IdRol = ?, NombreCompleto = ?, Documento = ?, Correo = ?, 
                    Telefono = ?, FotoPerfil = ?, Tema = ?, Idioma = ?
                WHERE IdUsuario = ? AND Estado = 'activo'
            `, [
                IdRol, NombreCompleto, Documento, Correo, Telefono,
                FotoPerfil, Tema, Idioma, id
            ]);

            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Eliminar usuario (cambio de estado)
    static async deleteUser(id) {
        try {
            const [result] = await pool.execute(`
                UPDATE Usuario 
                SET Estado = 'inactivo' 
                WHERE IdUsuario = ?
            `, [id]);

            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Cambiar contraseña
    static async changePassword(id, newPassword) {
        try {
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            
            const [result] = await pool.execute(`
                UPDATE Usuario 
                SET Contrasena = ? 
                WHERE IdUsuario = ? AND Estado = 'activo'
            `, [hashedPassword, id]);

            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

// Verificar credenciales de login
static async verifyCredentials(email, password) {
    try {
        // CORREGIR: La columna se llama NombreRol, no Nombre
        const [rows] = await pool.execute(`
            SELECT u.*, r.NombreRol 
            FROM Usuario u 
            INNER JOIN Rol r ON u.IdRol = r.IdRol 
            WHERE u.Correo = ? AND u.Estado = 'activo'
        `, [email]);
        
        const user = rows[0];
        
        if (!user) {
            console.log('❌ Usuario no encontrado o inactivo:', email);
            return null;
        }

        console.log('🔍 Usuario encontrado en BD:', {
            id: user.IdUsuario,
            email: user.Correo,
            nombre: user.NombreCompleto,
            rol: user.NombreRol,
            estado: user.Estado
        });

        const isPasswordValid = await bcrypt.compare(password, user.Contrasena);
        
        console.log('🔑 Validación de contraseña:', isPasswordValid);
        
        if (!isPasswordValid) {
            console.log('❌ Contraseña incorrecta para:', email);
            return null;
        }

        // No retornar la contraseña
        const { Contrasena, ...userWithoutPassword } = user;
        console.log('✅ Credenciales válidas para:', email);
        return userWithoutPassword;
    } catch (error) {
        console.error('💥 Error en verifyCredentials:', error);
        throw error;
    }
}

    // Obtener todos los roles
    static async getRoles() {
        try {
            const [rows] = await pool.execute('SELECT * FROM Rol');
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = UserModel;