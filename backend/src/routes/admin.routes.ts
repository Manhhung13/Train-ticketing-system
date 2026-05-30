import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Apply admin guard to all routes
router.use(authenticateJWT);
router.use(requireRole('ADMIN'));

// Dashboard stats
router.get('/dashboard', adminController.getDashboardStats);

// Stations CRUD
router.get('/stations', adminController.getStations);
router.post('/stations', adminController.createStation);
router.put('/stations/:id', adminController.updateStation);
router.delete('/stations/:id', adminController.deleteStation);

// Routes CRUD
router.get('/routes', adminController.getRoutes);
router.post('/routes', adminController.createRoute);
router.put('/routes/:id', adminController.updateRoute);
router.delete('/routes/:id', adminController.deleteRoute);

// Trains CRUD
router.get('/trains', adminController.getTrains);
router.post('/trains', adminController.createTrain);
router.put('/trains/:id', adminController.updateTrain);
router.delete('/trains/:id', adminController.deleteTrain);

// Carriages CRUD
router.get('/carriages', adminController.getCarriages);
router.post('/carriages', adminController.createCarriage);
router.put('/carriages/:id', adminController.updateCarriage);
router.delete('/carriages/:id', adminController.deleteCarriage);

// Journeys CRUD
router.get('/journeys', adminController.getJourneys);
router.post('/journeys', adminController.createJourney);
router.put('/journeys/:id', adminController.updateJourney);
router.delete('/journeys/:id', adminController.deleteJourney);

// Payments & Refunds
router.get('/payments', adminController.getPayments);
router.get('/refunds', adminController.getRefunds);

export default router;
