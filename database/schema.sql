CREATE DATABASE IF NOT EXISTS sales_db;
USE sales_db;

-- Productos table
CREATE TABLE productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10, 2) NOT NULL,
  cantidad INT NOT NULL DEFAULT 0,
  categoria VARCHAR(100),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ventas table
CREATE TABLE ventas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  cantidad_vendida INT NOT NULL,
  fecha_venta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);

-- Sample data
INSERT INTO productos (nombre, descripcion, precio, cantidad, categoria) VALUES
('Laptop', 'Laptop Dell 15 pulgadas', 45000.00, 10, 'Electrónica'),
('Mouse', 'Mouse inalámbrico', 1500.00, 50, 'Accesorios'),
('Teclado', 'Teclado mecánico RGB', 8000.00, 25, 'Accesorios');