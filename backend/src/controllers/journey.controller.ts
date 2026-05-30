import { Request, Response } from 'express';
import { journeyService } from '../services/journey.service';
import { stationRepository } from '../repositories/station.repository';

export class JourneyController {
  async listStations(req: Request, res: Response) {
    try {
      const stations = await stationRepository.findAll();
      res.status(200).json(stations);
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Failed to fetch stations' });
    }
  }

  async search(req: Request, res: Response) {
    try {
      const { sourceStationId, destinationStationId, departureDate } = req.query;
      const journeys = await journeyService.search(
        Number(sourceStationId),
        Number(destinationStationId),
        String(departureDate)
      );
      res.status(200).json(journeys);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Journey search failed' });
    }
  }

  async getDetails(req: Request, res: Response) {
    try {
      const journeyId = Number(req.params.id);
      const details = await journeyService.getJourneyDetails(journeyId);
      res.status(200).json(details);
    } catch (error: any) {
      res.status(404).json({ message: error.message || 'Journey details not found' });
    }
  }

  async getSeatMap(req: Request, res: Response) {
    try {
      const journeyId = Number(req.params.id);
      const seatMap = await journeyService.getSeatMap(journeyId);
      res.status(200).json(seatMap);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to fetch seat map' });
    }
  }
}

export const journeyController = new JourneyController();
