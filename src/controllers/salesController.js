const db = require('../config/db');

// Get all sales
const dayjs = require("dayjs");

const formatDate = (date) => dayjs(date).format("DD/MM/YYYY  HH:mm");

// Get all sales
const getAllSales = async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT v.id, v.producto_id, v.cantidad_vendida, v.fecha_venta,
              p.nombre, p.precio, p.categoria
       FROM ventas v
       JOIN productos p ON v.producto_id = p.id
       ORDER BY v.fecha_venta DESC`
    );

    const formatted = sales.map(s => ({
      ...s,
      fecha_venta: formatDate(s.fecha_venta)
    }));

    res.json(formatted);
  } 
  catch (error) {
    res.status(500).json({ message: 'Error al obtener ventas', error: error.message });
  }
};

// Get sale by ID
const getSaleById = async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT v.id, v.producto_id, v.cantidad_vendida, v.fecha_venta,
              p.nombre, p.precio, p.descripcion, p.categoria
       FROM ventas v
       JOIN productos p ON v.producto_id = p.id
       WHERE v.id = ?`,
      [req.params.id]
    );

    if (sales.length === 0) {
      return res.status(404).json({ message: 'Venta no encontrada' });
    }

    res.json(sales[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener venta', error: error.message });
  }
};

// Create sale (with stock validation)
const createSale = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { productoId, cantidadVendida } = req.body;

    if (!productoId || !cantidadVendida) {
      await connection.rollback();
      return res.status(400).json({ message: 'ProductoId y cantidadVendida son requeridos' });
    }

    // Check if product exists and has enough stock
    const [products] = await connection.query(
      'SELECT cantidad FROM productos WHERE id = ?',
      [productoId]
    );

    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    if (products[0].cantidad < cantidadVendida) {
      await connection.rollback();
      return res.status(400).json({ 
        message: 'Stock insuficiente',
        stockDisponible: products[0].cantidad
      });
    }

    // Create sale
    const [saleResult] = await connection.query(
      'INSERT INTO ventas (producto_id, cantidad_vendida) VALUES (?, ?)',
      [productoId, cantidadVendida]
    );

    // Update product stock
    await connection.query(
      'UPDATE productos SET cantidad = cantidad - ? WHERE id = ?',
      [cantidadVendida, productoId]
    );

    await connection.commit();

    res.status(201).json({
      message: 'Venta registrada exitosamente',
      id: saleResult.insertId
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Error al crear venta', error: error.message });
  } finally {
    connection.release();
  }
};

// Delete sale (and restore stock)
const deleteSale = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    // Get sale info before deleting
    const [sales] = await connection.query(
      'SELECT producto_id, cantidad_vendida FROM ventas WHERE id = ?',
      [req.params.id]
    );

    if (sales.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Venta no encontrada' });
    }

    const { producto_id, cantidad_vendida } = sales[0];

    // Restore stock
    await connection.query(
      'UPDATE productos SET cantidad = cantidad + ? WHERE id = ?',
      [cantidad_vendida, producto_id]
    );

    // Delete sale
    await connection.query('DELETE FROM ventas WHERE id = ?', [req.params.id]);

    await connection.commit();

    res.json({ message: 'Venta eliminada y stock restaurado' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Error al eliminar venta', error: error.message });
  } finally {
    connection.release();
  }
};

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  deleteSale
};