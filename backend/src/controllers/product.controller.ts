import { Request, Response } from 'express'
import { ProductService } from '../services/product.service'

export class ProductController {
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await ProductService.getAllCategories()
      res.status(200).json({ success: true, data: categories })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async getBrands(req: Request, res: Response) {
    try {
      const brands = await ProductService.getAllBrands()
      res.status(200).json({ success: true, data: brands })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const result = await ProductService.getAllProducts(req.query)
      res.status(200).json({
        success: true,
        message: 'Products retrieved successfully',
        data: result.products,
        meta: result.meta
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

  static async getBySlug(req: Request, res: Response) {
    try {
      const slug = req.params.slug as string
      const result = await ProductService.getProductBySlug(slug)
      res.status(200).json({
        success: true,
        message: 'Product retrieved successfully',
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

  static async getById(req: Request, res: Response) {
    try {
      const id = req.params.id as string
      const result = await ProductService.getProductById(id)
      res.status(200).json({
        success: true,
        message: 'Product retrieved successfully',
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

  static async create(req: Request, res: Response) {
    try {
      const product = await ProductService.createProduct(req.body)
      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product,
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

  static async update(req: Request, res: Response) {
    try {
      const id = req.params.id as string
      const product = await ProductService.updateProduct(id, req.body)
      res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: product,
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

  static async delete(req: Request, res: Response) {
    try {
      const id = req.params.id as string
      await ProductService.deleteProduct(id)
      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
        data: null,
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

  static async getReviews(req: Request, res: Response) {
    try {
      const id = req.params.id as string
      const result = await ProductService.getProductReviews(id)
      res.status(200).json({ success: true, data: result })
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message })
    }
  }

  static async submitReview(req: any, res: Response) {
    try {
      const id = req.params.id as string
      const customerId = req.user.id
      const result = await ProductService.submitReview(id, customerId, req.body)
      res.status(201).json({ success: true, message: 'Review submitted', data: result })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }

  static async subscribeBackInStock(req: Request, res: Response) {
    try {
      const id = req.params.id as string
      const { email } = req.body
      if (!email) throw new Error('Email is required')
      const result = await ProductService.subscribeBackInStock(id, email)
      res.status(201).json({ success: true, message: 'Subscribed successfully', data: result })
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message })
    }
  }
}
