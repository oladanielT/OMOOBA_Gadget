import { Router } from 'express'
import * as AdminController from '../controllers/admin.controller'
import multer from 'multer'
import path from 'path'
import { authenticate, authorize } from '../middlewares/auth.middleware'

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'))
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ storage })

const router = Router()

router.use(authenticate, authorize(['ADMIN', 'SUPER_ADMIN']))

router.get('/dashboard', AdminController.getDashboardKPIs)
router.get('/customers', AdminController.getCustomers)
router.get('/orders', AdminController.getOrders)
router.get('/orders/:id', AdminController.getOrderById)
router.put('/orders/:id/status', AdminController.updateOrderStatus)
router.get('/categories', AdminController.getCategories)
router.post('/categories', AdminController.createCategory)
router.put('/categories/:id', AdminController.updateCategory)
router.delete('/categories/:id', AdminController.deleteCategory)

router.get('/brands', AdminController.getBrands)
router.post('/brands', AdminController.createBrand)
router.put('/brands/:id', AdminController.updateBrand)
router.delete('/brands/:id', AdminController.deleteBrand)

router.get('/banners', AdminController.getBanners)
router.post('/banners', AdminController.createBanner)
router.put('/banners/:id', AdminController.updateBanner)
router.delete('/banners/:id', AdminController.deleteBanner)

router.get('/coupons', AdminController.getCoupons)
router.post('/coupons', AdminController.createCoupon)
router.delete('/coupons/:id', AdminController.deleteCoupon)

router.get('/reviews', AdminController.getReviews)
router.put('/reviews/:id/status', AdminController.updateReviewStatus)
router.delete('/reviews/:id', AdminController.deleteReview)

router.get('/media', AdminController.getMedia)
router.post('/media/upload', upload.single('file'), AdminController.uploadMedia)
router.delete('/media/:id', AdminController.deleteMedia)

router.get('/repairs', AdminController.getRepairs)
router.put('/repairs/:id', AdminController.updateRepair)

router.get('/trade-ins', AdminController.getTradeIns)
router.put('/trade-ins/:id', AdminController.updateTradeIn)

router.get('/analytics', AdminController.getAnalytics)

router.get('/users', AdminController.getUsers)
router.put('/users/:id/role', AdminController.updateUserRole)
router.put('/users/:id/status', AdminController.updateUserStatus)
router.delete('/users/:id', AdminController.deleteUser)

router.get('/inventory', AdminController.getInventory)
router.put('/inventory', AdminController.updateInventory)

export default router
