import { Router } from 'express'
import { ProductController } from '../controllers/product.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

router.get('/categories', ProductController.getCategories)
router.get('/brands', ProductController.getBrands)
router.get('/', ProductController.getAll)
router.get('/:slug', ProductController.getBySlug)
router.get('/id/:id', ProductController.getById)

// Reviews
router.get('/:id/reviews', ProductController.getReviews)
router.post('/:id/reviews', authenticate, ProductController.submitReview)

router.post('/', authenticate, ProductController.create)
router.put('/:id', authenticate, ProductController.update)
router.delete('/:id', authenticate, ProductController.delete)

export default router
