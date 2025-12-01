
const CONFIG = {
    API_BASE_URL: 'http://localhost:3000/api',
    MESSAGE_TIMEOUT: 5000,
    ENDPOINTS: {
        PRODUCTOS: '/productos',
        VENTAS: '/ventas'
    }
};

class ApiService {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
    }

    async get(endpoint) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('GET Error:', error);
            throw error;
        }
    }

    async post(endpoint, data) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error en la solicitud');
            }

            return result;
        } catch (error) {
            console.error('POST Error:', error);
            throw error;
        }
    }

    async put(endpoint, data) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error en la solicitud');
            }

            return result;
        } catch (error) {
            console.error('PUT Error:', error);
            throw error;
        }
    }

    async delete(endpoint) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('DELETE Error:', error);
            throw error;
        }
    }
}

class UIService {
    showMessage(elementId, message, type) {
        const element = document.getElementById(elementId);
        if (!element) return;

        element.textContent = message;
        element.className = `message ${type}`;
        element.style.display = 'block';

        setTimeout(() => {
            element.style.display = 'none';
        }, CONFIG.MESSAGE_TIMEOUT);
    }

    showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = '<p class="loading">Cargando...</p>';
        }
    }

    showError(elementId, message = 'Error al cargar datos') {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = `<p class="loading">${message}</p>`;
        }
    }

    clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
        }
    }

    renderTable(elementId, html) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = html;
        }
    }
}

class TableBuilder {
    constructor() {
        this.headers = [];
        this.rows = [];
    }

    setHeaders(headers) {
        this.headers = headers;
        return this;
    }

    addRow(cells) {
        this.rows.push(cells);
        return this;
    }

    build() {
        let html = '<table><thead><tr>';

        this.headers.forEach(header => {
            html += `<th>${header}</th>`;
        });

        html += '</tr></thead><tbody>';

        this.rows.forEach(cells => {
            html += '<tr>';
            cells.forEach(cell => {
                html += `<td>${cell}</td>`;
            });
            html += '</tr>';
        });

        html += '</tbody></table>';

        return html;
    }
}

class StatsCalculator {
    constructor(productos) {
        this.productos = productos;
    }

    getTotalProducts() {
        return this.productos.length;
    }

    getTotalStock() {
        return this.productos.reduce((sum, p) => sum + p.cantidad, 0);
    }

    getInventoryValue() {
        return this.productos.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
    }

    getAllStats() {
        return {
            totalProducts: this.getTotalProducts(),
            totalStock: this.getTotalStock(),
            inventoryValue: this.getInventoryValue()
        };
    }
}

class ProductoService {
    constructor(apiService, uiService) {
        this.api = apiService;
        this.ui = uiService;
    }

    async getAll() {
        return await this.api.get(CONFIG.ENDPOINTS.PRODUCTOS);
    }

    async create(productoData) {
        return await this.api.post(CONFIG.ENDPOINTS.PRODUCTOS, productoData);
    }

    async update(id, productoData) {
        return await this.api.put(`${CONFIG.ENDPOINTS.PRODUCTOS}/${id}`, productoData);
    }

    async getById(id) {
        return await this.api.get(`${CONFIG.ENDPOINTS.PRODUCTOS}/${id}`);
    }

    async delete(id) {
        return await this.api.delete(`${CONFIG.ENDPOINTS.PRODUCTOS}/${id}`);
    }

    renderStats(productos) {
        const stats = new StatsCalculator(productos).getAllStats();

        const html = `
            <div class="stat-card">
                <h3>Total Productos</h3>
                <div class="number">${stats.totalProducts}</div>
            </div>
            <div class="stat-card">
                <h3>Total en Stock</h3>
                <div class="number">${stats.totalStock}</div>
            </div>
            <div class="stat-card">
                <h3>Valor Inventario</h3>
                <div class="number">$${stats.inventoryValue.toFixed(2)}</div>
            </div>
        `;

        this.ui.renderTable('statsContainer', html);
    }

    renderTable(productos) {
        const tableBuilder = new TableBuilder()
            .setHeaders(['ID', 'Nombre', 'Precio', 'Stock', 'Categoría', 'Acciones']);

        productos.forEach(p => {
            tableBuilder.addRow([
                p.id,
                p.nombre,
                `$${parseFloat(p.precio).toFixed(2)}`,
                p.cantidad,
                p.categoria || '-',
                `<div class="actions">
                    <button class="edit" onclick="app.editProducto(${p.id})">Editar</button>
                    <button class="delete" onclick="app.deleteProducto(${p.id})">Eliminar</button>
                </div>`
            ]);
        });

        this.ui.renderTable('productosTable', tableBuilder.build());
    }

    renderSelect(productos) {
        const select = document.getElementById('saleProducto');
        if (!select) return;

        select.innerHTML = '<option value="">Seleccione un producto...</option>';

        productos.forEach(p => {
            select.innerHTML += `<option value="${p.id}">${p.nombre} (Stock: ${p.cantidad})</option>`;
        });
    }
}

class VentaService {
    constructor(apiService, uiService) {
        this.api = apiService;
        this.ui = uiService;
    }

    async getAll() {
        return await this.api.get(CONFIG.ENDPOINTS.VENTAS);
    }

    async create(ventaData) {
        return await this.api.post(CONFIG.ENDPOINTS.VENTAS, ventaData);
    }

    async delete(id) {
        return await this.api.delete(`${CONFIG.ENDPOINTS.VENTAS}/${id}`);
    }

    renderTable(ventas) {
        const tableBuilder = new TableBuilder()
            .setHeaders(['ID', 'Producto', 'Cantidad', 'Precio Unit.', 'Total', 'Fecha', 'Acciones']);

        ventas.forEach(v => {
            const total = v.precio * v.cantidad_vendida;
            const fecha = new Date(v.fecha_venta).toLocaleString();

            tableBuilder.addRow([
                v.id,
                v.nombre,
                v.cantidad_vendida,
                `$${parseFloat(v.precio).toFixed(2)}`,
                `$${total.toFixed(2)}`,
                fecha,
                `<button class="btn-delete" onclick="app.deleteVenta(${v.id})">Eliminar</button>`
            ]);
        });

        this.ui.renderTable('ventasTable', tableBuilder.build());
    }
}

class TabManager {
    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Deactivate all buttons
        document.querySelectorAll('.tab').forEach(btn => {
            btn.classList.remove('active');
        });

        // Show selected tab
        const selectedTab = document.getElementById(tabName);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }

        // Activate clicked button
        const clickedBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (clickedBtn) {
            clickedBtn.classList.add('active');
        }
    }
}

class Application {
    constructor() {
        // Initialize services (Dependency Injection)
        this.apiService = new ApiService(CONFIG.API_BASE_URL);
        this.uiService = new UIService();
        this.productoService = new ProductoService(this.apiService, this.uiService);
        this.ventaService = new VentaService(this.apiService, this.uiService);
        this.tabManager = new TabManager();
    }

    async init() {
        this.setupEventListeners();
        await this.loadProductos();
    }

    setupEventListeners() {
        // Tab buttons
        document.querySelectorAll('.tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.tabManager.switchTab(tabName);
                this.handleTabSwitch(tabName);
            });
        });

        // Producto form
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSaveProducto();
            });
        }

        // Venta form
        const saleForm = document.getElementById('saleForm');
        if (saleForm) {
            saleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCreateVenta();
            });
        }

        // Cancel button
        const cancelBtn = document.getElementById('btnCancelProduct');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.uiService.clearForm('productForm');
                document.getElementById('productId').value = '';
                document.getElementById('productSubmitBtn').textContent = 'Crear Producto';
            });
        }
    }

    handleTabSwitch(tabName) {
        if (tabName === 'productos') {
            this.loadProductos();
        } else if (tabName === 'ventas') {
            this.loadProductosForSelect();
            this.loadVentas();
        }
    }

    async loadProductos() {
        try {
            this.uiService.showLoading('productosTable');
            const productos = await this.productoService.getAll();
            this.productoService.renderStats(productos);
            this.productoService.renderTable(productos);
        } catch (error) {
            this.uiService.showError('productosTable', 'Error al cargar productos');
        }
    }

    async loadProductosForSelect() {
        try {
            const productos = await this.productoService.getAll();
            this.productoService.renderSelect(productos);
        } catch (error) {
            console.error('Error loading productos for select:', error);
        }
    }

    async loadVentas() {
        try {
            this.uiService.showLoading('ventasTable');
            const ventas = await this.ventaService.getAll();
            this.ventaService.renderTable(ventas);
        } catch (error) {
            this.uiService.showError('ventasTable', 'Error al cargar ventas');
        }
    }

    async handleSaveProducto() {
        const id = document.getElementById('productId').value;
        const data = {
            nombre: document.getElementById('productNombre').value,
            descripcion: document.getElementById('productDescripcion').value,
            precio: parseFloat(document.getElementById('productPrecio').value),
            cantidad: parseInt(document.getElementById('productCantidad').value),
            categoria: document.getElementById('productCategoria').value
        };

        try {
            if (id) {
                await this.productoService.update(id, data);
                this.uiService.showMessage('productMessage', 'Producto actualizado exitosamente', 'success');
            } else {
                await this.productoService.create(data);
                this.uiService.showMessage('productMessage', 'Producto agregado exitosamente', 'success');
            }
            this.uiService.clearForm('productForm');
            document.getElementById('productId').value = '';
            document.getElementById('productSubmitBtn').textContent = 'Crear Producto';
            await this.loadProductos();
        } catch (error) {
            this.uiService.showMessage('productMessage', error.message || 'Error al guardar producto', 'error');
        }
    }

    async editProducto(id) {
        try {
            const producto = await this.productoService.getById(id);
            document.getElementById('productId').value = producto.id;
            document.getElementById('productNombre').value = producto.nombre;
            document.getElementById('productDescripcion').value = producto.descripcion || '';
            document.getElementById('productPrecio').value = producto.precio;
            document.getElementById('productCantidad').value = producto.cantidad;
            document.getElementById('productCategoria').value = producto.categoria || '';

            document.getElementById('productSubmitBtn').textContent = 'Actualizar Producto';
            this.tabManager.switchTab('productos');
            window.scrollTo(0, 0);
        } catch (error) {
            this.uiService.showMessage('productMessage', 'Error al cargar producto para editar', 'error');
        }
    }

    async handleCreateVenta() {
        const data = {
            productoId: parseInt(document.getElementById('saleProducto').value),
            cantidadVendida: parseInt(document.getElementById('saleCantidad').value)
        };

        try {
            await this.ventaService.create(data);
            this.uiService.showMessage('saleMessage', 'Venta registrada exitosamente', 'success');
            this.uiService.clearForm('saleForm');
            await this.loadVentas();
            await this.loadProductosForSelect();
        } catch (error) {
            this.uiService.showMessage('saleMessage', error.message || 'Error al registrar venta', 'error');
        }
    }

    async deleteProducto(id) {
        if (!confirm('¿Está seguro de eliminar este producto?')) return;

        try {
            await this.productoService.delete(id);
            this.uiService.showMessage('productMessage', 'Producto eliminado exitosamente', 'success');
            await this.loadProductos();
        } catch (error) {
            this.uiService.showMessage('productMessage', 'Error al eliminar producto', 'error');
        }
    }

    async deleteVenta(id) {
        if (!confirm('¿Está seguro de eliminar esta venta? El stock será restaurado.')) return;

        try {
            await this.ventaService.delete(id);
            this.uiService.showMessage('saleMessage', 'Venta eliminada y stock restaurado', 'success');
            await this.loadVentas();
            await this.loadProductosForSelect();
        } catch (error) {
            this.uiService.showMessage('saleMessage', 'Error al eliminar venta', 'error');
        }
    }
}

const app = new Application();
window.app = app; // Expose to window for onclick handlers
app.init();