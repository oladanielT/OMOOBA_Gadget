import { Router } from 'express'
import { PaymentMethodController } from '../controllers/payment-method.controller'

const router = Router()
router.get('/', PaymentMethodController.getActiveMethods)

export default router
