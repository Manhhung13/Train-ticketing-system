import { prisma } from '../config/db';
import { JourneySeatStatus } from '@prisma/client';

export class JourneyRepository {
  async searchJourneys(sourceId: number, destId: number, dateStr: string) {
    const startOfDay = new Date(dateStr);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(dateStr);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.journey.findMany({
      where: {
        route: {
          sourceStationId: sourceId,
          destinationStationId: destId,
        },
        departureTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        train: true,
        route: {
          include: {
            sourceStation: true,
            destinationStation: true,
          },
        },
        journeySeats: {
          select: {
            status: true,
          },
        },
      },
      orderBy: {
        departureTime: 'asc',
      },
    });
  }

  async findById(id: number) {
    return prisma.journey.findUnique({
      where: { id },
      include: {
        train: {
          include: {
            carriages: {
              include: {
                seats: true,
              },
            },
          },
        },
        route: {
          include: {
            sourceStation: true,
            destinationStation: true,
          },
        },
      },
    });
  }

  async findJourneySeats(journeyId: number) {
    // Return seats for a journey grouped by carriage or as a list
    // Make sure we release expired HELD seats first
    await this.releaseExpiredHolds();

    return prisma.journeySeat.findMany({
      where: { journeyId },
      include: {
        seat: {
          include: {
            carriage: true,
          },
        },
      },
      orderBy: [
        { seat: { carriage: { id: 'asc' } } },
        { seat: { seatNumber: 'asc' } }
      ]
    });
  }

  async releaseExpiredHolds() {
    const now = new Date();
    // Expiration logic: if status is HELD and holdExpiresAt is in the past, reset to AVAILABLE and clear booking hold
    const expiredSeats = await prisma.journeySeat.findMany({
      where: {
        status: JourneySeatStatus.HELD,
        holdExpiresAt: {
          lt: now,
        },
      },
    });

    if (expiredSeats.length > 0) {
      await prisma.journeySeat.updateMany({
        where: {
          id: {
            in: expiredSeats.map(s => s.id),
          },
        },
        data: {
          status: JourneySeatStatus.AVAILABLE,
          heldByBookingId: null,
          holdExpiresAt: null,
        },
      });

      // Update the expired bookings status if they were in PENDING_PAYMENT
      const bookingIds = Array.from(new Set(expiredSeats.map(s => s.heldByBookingId).filter((id): id is number => id !== null)));
      if (bookingIds.length > 0) {
        await prisma.booking.updateMany({
          where: {
            id: { in: bookingIds },
            status: 'PENDING_PAYMENT',
          },
          data: {
            status: 'EXPIRED',
          },
        });
      }
    }
  }

  async create(data: any) {
    const journey = await prisma.journey.create({ data });
    
    // Auto-create JourneySeats for the new journey
    const trainCarriages = await prisma.carriage.findMany({
      where: { trainId: journey.trainId },
      include: { seats: true },
    });

    const journeySeatsData = [];
    for (const carriage of trainCarriages) {
      for (const seat of carriage.seats) {
        journeySeatsData.push({
          journeyId: journey.id,
          seatId: seat.id,
          status: JourneySeatStatus.AVAILABLE,
        });
      }
    }

    if (journeySeatsData.length > 0) {
      await prisma.journeySeat.createMany({
        data: journeySeatsData,
      });
    }

    return journey;
  }

  async update(id: number, data: any) {
    return prisma.journey.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    return prisma.journey.delete({
      where: { id },
    });
  }
}

export const journeyRepository = new JourneyRepository();
