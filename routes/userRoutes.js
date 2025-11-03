const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');

// Rutas de usuarios
router.get('/', UserController.getAllUsers);
router.get('/roles', UserController.getRoles);
router.get('/:id', UserController.getUserById);
router.post('/', UserController.createUser);
router.put('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);
router.post('/login', UserController.login);
router.put('/:id/password', UserController.changePassword);

module.exports = router;