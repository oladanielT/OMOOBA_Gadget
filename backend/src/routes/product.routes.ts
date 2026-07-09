import { Router } from 'express'
import { ProductController } from '../controllers/product.controller'
import { authenticate, authorize } from '../middlewares/auth.middleware'

const router = Router()

router.get('/categories', ProductController.getCategories)
router.get('/brands', ProductController.getBrands)
router.get('/', ProductController.getAll)
router.get('/:slug', ProductController.getBySlug)
router.get('/id/:id', ProductController.getById)

// Reviews
router.get('/:id/reviews', ProductController.getReviews)
router.post('/:id/reviews', authenticate, ProductController.submitReview)

router.post('/', authenticate, authorize(['ADMIN', 'SUPER_ADMIN']), ProductController.create)
router.put('/:id', authenticate, authorize(['ADMIN', 'SUPER_ADMIN']), ProductController.update)
router.delete('/:id', authenticate, authorize(['ADMIN', 'SUPER_ADMIN']), ProductController.delete)
router.post('/:id/back-in-stock', ProductController.subscribeBackInStock)

export default router
