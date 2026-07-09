import { Request, Response } from 'express'
import { CartService } from '../services/cart.service'
import { AuthRequest } from '../middlewares/auth.middleware'

export class CartController {
  static async getCart(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const cart = await CartService.getCart(customerId)
      res.status(200).json({ success: true, data: cart })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async syncCart(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const cart = await CartService.syncCart(customerId, req.body.items)
      res.status(200).json({ success: true, data: cart })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }
}
