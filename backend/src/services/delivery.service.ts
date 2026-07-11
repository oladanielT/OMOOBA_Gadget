import prisma from '../database/prisma'

export class DeliveryService {
  static async getActiveMethods() {
    return prisma.deliveryMethod.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    })
  }
}
