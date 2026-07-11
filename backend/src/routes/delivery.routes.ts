import { Router } from 'express'
import { DeliveryController } from '../controllers/delivery.controller'

const router = Router()

router.get('/', DeliveryController.getActiveMethods)

export default router
