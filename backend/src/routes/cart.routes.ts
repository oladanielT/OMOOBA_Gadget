import { Router } from 'express'
import { CartController } from '../controllers/cart.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

router.use(authenticate)

router.get('/', CartController.getCart)
router.post('/sync', CartController.syncCart)

export default router
