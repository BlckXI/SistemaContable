import { Request, Response } from 'express';
import { RegisterSaleUseCase } from '../../application/use-cases/RegisterSale';
import { RegisterPurchaseUseCase } from '../../application/use-cases/RegisterPurchase';

export class TransactionController {
  async createSale(req: Request, res: Response) {
    try {
      const useCase = new RegisterSaleUseCase();
      const sale = await useCase.execute(req.body);
      res.status(201).json(sale);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async createPurchase(req: Request, res: Response) {
    try {
      const useCase = new RegisterPurchaseUseCase();
      const purchase = await useCase.execute(req.body);
      res.status(201).json(purchase);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}