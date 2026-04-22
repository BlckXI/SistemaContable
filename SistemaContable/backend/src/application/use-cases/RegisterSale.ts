import { prisma } from '../../infrastructure/database/prisma';

export class RegisterSaleUseCase {
  async execute(data: { clientId?: string, method: 'CASH' | 'TRANSFER', items: { productId: string, quantity: number, price: number }[] }) {
    
    const totalAmount = data.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);

    const sale = await prisma.$transaction(async (tx) => {
      
      const newSale = await tx.sale.create({
        data: {
          totalAmount,
          paymentMethod: data.method,
          clientId: data.clientId,
          details: {
            create: data.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.price,
              subtotal: item.quantity * item.price
            }))
          }
        }
      });

      // Lógica de inventario: Salidas
      for (const item of data.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        
        if (!product || product.stock < item.quantity) {
          throw new Error(`Inventario insuficiente para el producto con ID: ${item.productId}`);
        }

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: product.stock - item.quantity }
        });
      }

      return newSale;
    });

    return sale;
  }
}