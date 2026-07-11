import { Request, Response } from 'express'
import { PaymentMethodService } from '../services/payment-method.service'

export class PaymentMethodController {
  static async getActiveMethods(_req: Request, res: Response) {
    try {
      const methods = await PaymentMethodService.getActiveMethods()
      res.status(200).json({ success: true, message: 'Payment methods retrieved', data: methods, meta: {} })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message, data: null, meta: {} })
    }
  }
}
