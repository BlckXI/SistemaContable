import express from 'express';
import cors from 'cors';
import { prisma } from './infrastructure/database/prisma';
import { ProductController } from './interface/controllers/ProductController';
import { TransactionController } from './interface/controllers/TransactionController';

const app = express();

app.use(cors());
app.use(express.json());

const productController = new ProductController();
const transactionController = new TransactionController();

// Healthcheck
app.get('/api/health', async (req, res) => {
  res.json({ status: 'OK', message: 'Backend funcionando correctamente' });
});

// Rutas de Productos
app.get('/api/products', productController.getAll);
app.post('/api/products', productController.create);

// Rutas de Transacciones (Ventas y Compras)
app.post('/api/sales', transactionController.createSale);
app.post('/api/purchases', transactionController.createPurchase);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});