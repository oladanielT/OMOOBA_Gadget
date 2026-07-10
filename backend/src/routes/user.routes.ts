import { Router } from 'express'
import { UserController } from '../controllers/user.controller'
import { authenticate } from '../middlewares/auth.middleware'
import multer from 'multer'
import path from 'path'

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'))
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, `repair-${uniqueSuffix}${path.extname(file.originalname)}`)
  },
})

const upload = multer({
  storage,
  limits: { files: 5, fileSize: 5 * 1024 * 1024 },
})

const router = Router()

router.use(authenticate)

router.get('/profile', UserController.getProfile)
router.patch('/profile', UserController.updateProfile)
router.get('/dashboard', UserController.getDashboard)
router.get('/orders', UserController.getOrders)
router.get('/wishlist', UserController.getWishlist)
router.post('/wishlist', UserController.addWishlistItem)
router.delete('/wishlist/:productId', UserController.removeWishlistItem)
router.get('/repairs', UserController.getRepairs)
router.post('/repairs', upload.array('photos', 5), UserController.createRepair)
router.get('/trade-ins', UserController.getTradeIns)
router.post('/trade-ins', UserController.createTradeIn)
router.get('/addresses', UserController.getAddresses)
router.post('/addresses', UserController.createAddress)
router.put('/addresses/:id', UserController.updateAddress)
router.delete('/addresses/:id', UserController.deleteAddress)
router.post('/addresses/:id/default', UserController.setDefaultAddress)

export default router
