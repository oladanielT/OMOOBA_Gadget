import { Request, Response } from 'express'
import { AuthService } from '../services/auth.service'

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const result = await AuthService.registerUser(req.body)
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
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

  static async login(req: Request, res: Response) {
    try {
      const result = await AuthService.loginUser(req.body)
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
        meta: {}
      })
    } catch (error: any) {
      res.status(401).json({
        success: false,
        message: error.message,
        data: null,
        meta: {}
      })
    }
  }
}
