const UserModel = require('../models/userModel');

class UserController {
    
    // Obtener todos los usuarios
    static async getAllUsers(req, res) {
        try {
            const users = await UserModel.getAllUsers();
            res.json({
                success: true,
                data: users,
                message: 'Usuarios obtenidos exitosamente'
            });
        } catch (error) {
            console.error('Error en getAllUsers:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuarios',
                error: error.message
            });
        }
    }

    // Obtener usuario por ID
    static async getUserById(req, res) {
        try {
            const { id } = req.params;
            const user = await UserModel.getUserById(id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                data: user,
                message: 'Usuario obtenido exitosamente'
            });
        } catch (error) {
            console.error('Error en getUserById:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuario',
                error: error.message
            });
        }
    }

    // Crear nuevo usuario
    static async createUser(req, res) {
        try {
            const userData = req.body;
            
            // Validaciones básicas
            if (!userData.NombreCompleto || !userData.Correo || !userData.Contrasena) {
                return res.status(400).json({
                    success: false,
                    message: 'Nombre, correo y contraseña son requeridos'
                });
            }

            // Verificar si el correo ya existe
            const existingUser = await UserModel.getUserByEmail(userData.Correo);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'El correo electrónico ya está registrado'
                });
            }

            const userId = await UserModel.createUser(userData);
            
            res.status(201).json({
                success: true,
                data: { id: userId },
                message: 'Usuario creado exitosamente'
            });
        } catch (error) {
            console.error('Error en createUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear usuario',
                error: error.message
            });
        }
    }

    // Actualizar usuario
    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const userData = req.body;

            // Verificar si el usuario existe
            const existingUser = await UserModel.getUserById(id);
            if (!existingUser) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            const success = await UserModel.updateUser(id, userData);
            
            if (!success) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo actualizar el usuario'
                });
            }

            res.json({
                success: true,
                message: 'Usuario actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error en updateUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar usuario',
                error: error.message
            });
        }
    }

    // Eliminar usuario
    static async deleteUser(req, res) {
        try {
            const { id } = req.params;

            // Verificar si el usuario existe
            const existingUser = await UserModel.getUserById(id);
            if (!existingUser) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            const success = await UserModel.deleteUser(id);
            
            if (!success) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo eliminar el usuario'
                });
            }

            res.json({
                success: true,
                message: 'Usuario eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error en deleteUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar usuario',
                error: error.message
            });
        }
    }

// Login de usuario - VERSIÓN CON DEBUG COMPLETO
static async login(req, res) {
    try {
        console.log('=== 🚀 INICIO PROCESO LOGIN ===');
        console.log('📨 Body recibido:', req.body);
        
        const { email, password } = req.body;
        
        console.log('📧 Email recibido:', email);
        console.log('🔑 Password recibido:', password ? '***' + password.slice(-2) : 'undefined');

        if (!email || !password) {
            console.log('❌ Faltan credenciales');
            return res.status(400).json({
                success: false,
                message: 'Correo y contraseña son requeridos'
            });
        }

        console.log('🔄 Llamando a UserModel.verifyCredentials...');
        
        const user = await UserModel.verifyCredentials(email, password);
        
        console.log('👤 Resultado de verifyCredentials:', user);

        if (!user) {
            console.log('❌ Credenciales inválidas o usuario no encontrado');
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        console.log('✅ LOGIN EXITOSO');
        console.log('📋 Datos del usuario autenticado:', {
            IdUsuario: user.IdUsuario,
            NombreCompleto: user.NombreCompleto,
            Correo: user.Correo,
            NombreRol: user.NombreRol,
            Estado: user.Estado
        });

        console.log('=== ✅ FIN PROCESO LOGIN EXITOSO ===');

        res.json({
            success: true,
            data: user,
            message: 'Login exitoso'
        });
    } catch (error) {
        console.error('💥 ERROR EN PROCESO LOGIN:', error);
        res.status(500).json({
            success: false,
            message: 'Error en el proceso de login',
            error: error.message
        });
    }
}

    // Cambiar contraseña
    static async changePassword(req, res) {
        try {
            const { id } = req.params;
            const { newPassword } = req.body;

            if (!newPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'La nueva contraseña es requerida'
                });
            }

            const success = await UserModel.changePassword(id, newPassword);
            
            if (!success) {
                return res.status(400).json({
                    success: false,
                    message: 'No se pudo cambiar la contraseña'
                });
            }

            res.json({
                success: true,
                message: 'Contraseña cambiada exitosamente'
            });
        } catch (error) {
            console.error('Error en changePassword:', error);
            res.status(500).json({
                success: false,
                message: 'Error al cambiar contraseña',
                error: error.message
            });
        }
    }

    // Obtener roles
    static async getRoles(req, res) {
        try {
            const roles = await UserModel.getRoles();
            res.json({
                success: true,
                data: roles,
                message: 'Roles obtenidos exitosamente'
            });
        } catch (error) {
            console.error('Error en getRoles:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener roles',
                error: error.message
            });
        }
    }
}

module.exports = UserController;