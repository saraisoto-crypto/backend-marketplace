const { Category } = require('../models');

const handleError = (res, error, message) => {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Ya existe una categoría con ese nombre',
      data: null
    });
  }
  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: error.errors.map((e) => e.message).join(', '),
      data: null
    });
  }
  console.error(message + ':', error);
  res.status(500).json({ success: false, message, data: null });
};

exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({ order: [['nombre', 'ASC']] });
    res.json({
      success: true,
      message: 'Categorías obtenidas correctamente',
      data: categories
    });
  } catch (error) {
    handleError(res, error, 'Error al obtener categorías');
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        data: null
      });
    }
    res.json({
      success: true,
      message: 'Categoría obtenida correctamente',
      data: category
    });
  } catch (error) {
    handleError(res, error, 'Error al obtener categoría');
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body || {};
    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'El nombre es requerido',
        data: null
      });
    }
    const category = await Category.create({ nombre, descripcion });
    res.status(201).json({
      success: true,
      message: 'Categoría creada correctamente',
      data: category
    });
  } catch (error) {
    handleError(res, error, 'Error al crear categoría');
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body || {};
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        data: null
      });
    }
    await category.update({ nombre, descripcion });
    res.json({
      success: true,
      message: 'Categoría actualizada correctamente',
      data: category
    });
  } catch (error) {
    handleError(res, error, 'Error al actualizar categoría');
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        data: null
      });
    }
    await category.destroy();
    res.json({
      success: true,
      message: 'Categoría eliminada correctamente',
      data: null
    });
  } catch (error) {
    handleError(res, error, 'Error al eliminar categoría');
  }
};
