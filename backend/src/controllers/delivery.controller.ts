import { Request, Response } from 'express'
import { DeliveryService } from '../services/delivery.service'

export class DeliveryController {
  static async getActiveMethods(_req: Request, res: Response) {
    try {
      const methods = await DeliveryService.getActiveMethods()
      res.status(200).json({
        success: true,
        message: 'Delivery methods retrieved',
        data: methods,
        meta: {},
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
        data: null,
        meta: {},
      })
    }
  }
}
