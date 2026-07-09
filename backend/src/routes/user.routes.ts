import { Router } from 'express'
import { UserController } from '../controllers/user.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

router.use(authenticate)

router.get('/dashboard', UserController.getDashboard)
router.get('/orders', UserController.getOrders)
router.get('/wishlist', UserController.getWishlist)

export default router
