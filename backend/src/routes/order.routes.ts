import { Router } from 'express'
import { OrderController } from '../controllers/order.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

// All order routes require authentication
router.use(authenticate)

router.post('/', OrderController.create)
router.post('/verify-payment', OrderController.verifyPayment)
router.get('/history', OrderController.getHistory)
router.get('/:id', OrderController.getById)

export default router
