import { Router } from 'express'
import { UserController } from '../controllers/user.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

router.use(authenticate)

router.get('/dashboard', UserController.getDashboard)
router.get('/orders', UserController.getOrders)
router.get('/wishlist', UserController.getWishlist)
router.post('/wishlist', UserController.addWishlistItem)
router.delete('/wishlist/:productId', UserController.removeWishlistItem)
router.get('/repairs', UserController.getRepairs)
router.post('/repairs', UserController.createRepair)
router.get('/trade-ins', UserController.getTradeIns)
router.post('/trade-ins', UserController.createTradeIn)

export default router
