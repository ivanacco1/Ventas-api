const db = require('../config/db');

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const [products] = await db.query('SELECT * FROM productos ORDER BY fecha_creacion DESC');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos', error: error.message });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const [products] = await db.query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    
    res.json(products[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener producto', error: error.message });
  }
};

// Create product
const createProduct = async (req, res) => {
  try {
    const { nombre, descripcion, precio, cantidad, categoria } = req.body;

    if (!nombre || !precio) {
      return res.status(400).json({ message: 'Nombre y precio son requeridos' });
    }

    const [result] = await db.query(
      'INSERT INTO productos (nombre, descripcion, precio, cantidad, categoria) VALUES (?, ?, ?, ?, ?)',
      [nombre, descripcion, precio, cantidad || 0, categoria]
    );

    res.status(201).json({
      message: 'Producto creado exitosamente',
      id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear producto', error: error.message });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { nombre, descripcion, precio, cantidad, categoria } = req.body;
    
    const [result] = await db.query(
      'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, cantidad = ?, categoria = ? WHERE id = ?',
      [nombre, descripcion, precio, cantidad, categoria, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto actualizado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar producto', error: error.message });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM productos WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar producto', error: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};