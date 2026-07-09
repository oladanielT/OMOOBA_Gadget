import { Request, Response } from 'express'
import { OrderService } from '../services/order.service'
import { AuthRequest } from '../middlewares/auth.middleware'

export class OrderController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const result = await OrderService.createOrder(customerId, req.body)
      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: result,
        meta: {}
      })
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
        data: null,
        meta: {}
      })
    }
  }

  static async getHistory(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const result = await OrderService.getOrderHistory(customerId)
      res.status(200).json({
        success: true,
        message: 'Order history retrieved',
        data: result,
        meta: {}
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
        data: null,
        meta: {}
      })
    }
  }

  static async verifyPayment(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const result = await OrderService.verifyPayment(customerId, req.body.reference)
      res.status(200).json({
        success: true,
        message: 'Payment verified',
        data: result,
        meta: {}
      })
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
        data: null,
        meta: {}
      })
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const customerId = req.user!.id
      const orderId = req.params.id as string
      const result = await OrderService.getOrderById(orderId, customerId)
      res.status(200).json({
        success: true,
        message: 'Order retrieved',
        data: result,
        meta: {}
      })
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
        data: null,
        meta: {}
      })
    }
  }
}
