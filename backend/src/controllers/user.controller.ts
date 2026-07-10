import { Response } from 'express'
import { UserService } from '../services/user.service'
import { AuthRequest } from '../middlewares/auth.middleware'

export class UserController {
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getProfile(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.updateProfile(req.user!.id, req.body)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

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

  static async addWishlistItem(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.addWishlistItem(req.user!.id, req.body.productId)
      res.status(201).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async removeWishlistItem(req: AuthRequest, res: Response) {
    try {
      await UserService.removeWishlistItem(req.user!.id, String(req.params.productId))
      res.status(200).json({ success: true })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async getRepairs(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getRepairs(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async createRepair(req: AuthRequest, res: Response) {
    try {
      const files = Array.isArray(req.files) ? req.files as Express.Multer.File[] : []
      const imageUrls = files.map((file) => `/uploads/${file.filename}`)
      const data = await UserService.createRepair(req.user!.id, req.body, imageUrls)
      res.status(201).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async getTradeIns(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getTradeIns(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async createTradeIn(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.createTradeIn(req.user!.id, req.body)
      res.status(201).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async getAddresses(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.getAddresses(req.user!.id)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async createAddress(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.createAddress(req.user!.id, req.body)
      res.status(201).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async updateAddress(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.updateAddress(req.user!.id, String(req.params.id), req.body)
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async deleteAddress(req: AuthRequest, res: Response) {
    try {
      await UserService.deleteAddress(req.user!.id, String(req.params.id))
      res.status(200).json({ success: true })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async setDefaultAddress(req: AuthRequest, res: Response) {
    try {
      const data = await UserService.setDefaultAddress(req.user!.id, String(req.params.id))
      res.status(200).json({ success: true, data })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }
}
