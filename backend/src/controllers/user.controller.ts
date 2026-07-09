import { Response } from 'express'
import { UserService } from '../services/user.service'
import { AuthRequest } from '../middlewares/auth.middleware'

export class UserController {
  static async getDashboard(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getDashboardData(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async getOrders(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getOrders(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async getWishlist(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getWishlist(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }
}
