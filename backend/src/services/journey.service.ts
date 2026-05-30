import { journeyRepository } from '../repositories/journey.repository';

export class JourneyService {
  async search(sourceId: number, destId: number, dateStr: string) {
    if (!sourceId || !destId || !dateStr) {
      throw new Error('Departure station, arrival station, and date are required.');
    }
    return journeyRepository.searchJourneys(sourceId, destId, dateStr);
  }

  async getJourneyDetails(id: number) {
    const journey = await journeyRepository.findById(id);
    if (!journey) {
      throw new Error('Journey not found');
    }
    return journey;
  }

  async getSeatMap(journeyId: number) {
    // Release any expired holds before querying
    await journeyRepository.releaseExpiredHolds();

    const journeySeats = await journeyRepository.findJourneySeats(journeyId);
    
    // Group the seats by carriage to make it clean for the frontend
    const carriageMap: { [key: number]: any } = {};

    for (const js of journeySeats) {
      const seat = js.seat;
      const carriage = seat.carriage;

      if (!carriageMap[carriage.id]) {
        carriageMap[carriage.id] = {
          id: carriage.id,
          name: carriage.name,
          type: carriage.type,
          totalSeats: carriage.totalSeats,
          seats: [],
        };
      }

      carriageMap[carriage.id].seats.push({
        id: seat.id,
        journeySeatId: js.id,
        seatNumber: seat.seatNumber,
        type: seat.type,
        priceModifier: seat.priceModifier,
        status: js.status, // AVAILABLE, HELD, BOOKED
        heldByBookingId: js.heldByBookingId,
        holdExpiresAt: js.holdExpiresAt,
      });
    }

    return Object.values(carriageMap);
  }
}

export const journeyService = new JourneyService();
