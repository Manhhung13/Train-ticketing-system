import { Router } from 'express';
import { journeyController } from '../controllers/journey.controller';

const router = Router();

router.get('/stations', journeyController.listStations);
router.get('/', journeyController.search);
router.get('/:id', journeyController.getDetails);
router.get('/:id/seatmap', journeyController.getSeatMap);

export default router;
