import { Router } from 'express'
import { ProductController } from '../controllers/product.controller'

const router = Router()

router.get('/categories', ProductController.getCategories)
router.get('/brands', ProductController.getBrands)
router.get('/', ProductController.getAll)
router.get('/:slug', ProductController.getBySlug)
router.get('/id/:id', ProductController.getById)
router.post('/', ProductController.create)
router.put('/:id', ProductController.update)
router.delete('/:id', ProductController.delete)

export default router
