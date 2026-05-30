import { Request, Response } from 'express';
import { adminService } from '../services/admin.service';

export class AdminController {
  // Stats dashboard
  async getDashboardStats(req: Request, res: Response) {
    try {
      const result = await adminService.getDashboardStats();
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Stats retrieval failed' });
    }
  }

  // --- STATIONS ---
  async getStations(req: Request, res: Response) {
    try {
      const stations = await adminService.getStations();
      res.status(200).json(stations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
  async createStation(req: Request, res: Response) {
    try {
      const station = await adminService.createStation(req.body);
      res.status(201).json(station);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async updateStation(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const station = await adminService.updateStation(id, req.body);
      res.status(200).json(station);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async deleteStation(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await adminService.deleteStation(id);
      res.status(200).json({ message: 'Station deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // --- ROUTES ---
  async getRoutes(req: Request, res: Response) {
    try {
      const routes = await adminService.getRoutes();
      res.status(200).json(routes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
  async createRoute(req: Request, res: Response) {
    try {
      const route = await adminService.createRoute(req.body);
      res.status(201).json(route);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async updateRoute(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const route = await adminService.updateRoute(id, req.body);
      res.status(200).json(route);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async deleteRoute(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await adminService.deleteRoute(id);
      res.status(200).json({ message: 'Route deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // --- TRAINS ---
  async getTrains(req: Request, res: Response) {
    try {
      const trains = await adminService.getTrains();
      res.status(200).json(trains);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
  async createTrain(req: Request, res: Response) {
    try {
      const train = await adminService.createTrain(req.body);
      res.status(201).json(train);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async updateTrain(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const train = await adminService.updateTrain(id, req.body);
      res.status(200).json(train);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async deleteTrain(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await adminService.deleteTrain(id);
      res.status(200).json({ message: 'Train deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // --- CARRIAGES ---
  async getCarriages(req: Request, res: Response) {
    try {
      const carriages = await adminService.getCarriages();
      res.status(200).json(carriages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
  async createCarriage(req: Request, res: Response) {
    try {
      const carriage = await adminService.createCarriage(req.body);
      res.status(201).json(carriage);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async updateCarriage(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const carriage = await adminService.updateCarriage(id, req.body);
      res.status(200).json(carriage);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async deleteCarriage(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await adminService.deleteCarriage(id);
      res.status(200).json({ message: 'Carriage deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // --- JOURNEYS ---
  async getJourneys(req: Request, res: Response) {
    try {
      const journeys = await adminService.getJourneys();
      res.status(200).json(journeys);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
  async createJourney(req: Request, res: Response) {
    try {
      const journey = await adminService.createJourney(req.body);
      res.status(201).json(journey);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async updateJourney(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const journey = await adminService.updateJourney(id, req.body);
      res.status(200).json(journey);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
  async deleteJourney(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await adminService.deleteJourney(id);
      res.status(200).json({ message: 'Journey deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // --- TRANSACTIONS ---
  async getPayments(req: Request, res: Response) {
    try {
      const payments = await adminService.getPayments();
      res.status(200).json(payments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async getRefunds(req: Request, res: Response) {
    try {
      const refunds = await adminService.getRefunds();
      res.status(200).json(refunds);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}

export const adminController = new AdminController();
