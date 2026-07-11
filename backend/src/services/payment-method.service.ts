import prisma from '../database/prisma'

export class PaymentMethodService {
  static async getActiveMethods() {
    return prisma.paymentMethod.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    })
  }
}
