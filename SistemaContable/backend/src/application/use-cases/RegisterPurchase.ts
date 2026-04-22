import { prisma } from '../../infrastructure/database/prisma';

export class RegisterPurchaseUseCase {
  async execute(data: { providerId: string, items: { productId: string, quantity: number, price: number }[] }) {
    
    const totalAmount = data.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);

    const purchase = await prisma.$transaction(async (tx) => {
      
      const newPurchase = await tx.purchase.create({
        data: {
          totalAmount,
          providerId: data.providerId,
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

      // Lógica de inventario: Entradas
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } }
        });
      }

      return newPurchase;
    });

    return purchase;
  }
}