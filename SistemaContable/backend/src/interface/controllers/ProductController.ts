import { Request, Response } from 'express';
import { prisma } from '../../infrastructure/database/prisma';

export class ProductController {
  async getAll(req: Request, res: Response) {
    try {
      const products = await prisma.product.findMany();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener productos' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const product = await prisma.product.create({
        data: req.body // Espera name, costPrice, salePrice, stock inicial
      });
      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ error: 'Error al crear producto' });
    }
  }
}