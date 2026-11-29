const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role.nombre },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

const toPublicUser = (user) => ({
  id: user.id,
  nombre: user.nombre,
  email: user.email,
  role: user.role.nombre
});

exports.register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body || {};

    if (!nombre || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y password son requeridos',
        data: null
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'El password debe tener al menos 6 caracteres',
        data: null
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ where: { email: normalizedEmail } });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        data: null
      });
    }

    const customerRole = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const created = await User.create({
      nombre,
      email: normalizedEmail,
      password,
      roleId: customerRole.id
    });

    const user = await User.findByPk(created.id, { include: { model: Role, as: 'role' } });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente',
      data: { token: signToken(user), user: toPublicUser(user) }
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: error.errors.map((e) => e.message).join(', '),
        data: null
      });
    }
    console.error('Error al registrar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      data: null
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y password son requeridos',
        data: null
      });
    }

    const user = await User.findOne({
      where: { email: String(email).trim().toLowerCase() },
      include: { model: Role, as: 'role' }
    });

    if (!user || !(await user.comparePassword(String(password)))) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: { token: signToken(user), user: toPublicUser(user) }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      data: null
    });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { include: { model: Role, as: 'role' } });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Usuario obtenido correctamente',
      data: toPublicUser(user)
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      data: null
    });
  }
};
