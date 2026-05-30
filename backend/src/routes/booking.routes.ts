import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { optionalAuthenticateJWT } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', optionalAuthenticateJWT, bookingController.create);
router.post('/pay', bookingController.pay);
router.get('/lookup', bookingController.lookup);
router.post('/refund/request', bookingController.requestRefund);
router.post('/refund/confirm', bookingController.confirmRefund);

export default router;
