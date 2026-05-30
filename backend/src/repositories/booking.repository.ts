import { prisma } from '../config/db';
import { BookingStatus, PaymentStatus, JourneySeatStatus, TicketStatus } from '@prisma/client';

export class BookingRepository {
  async findByCode(bookingCode: string) {
    return prisma.booking.findUnique({
      where: { bookingCode },
      include: {
        tickets: {
          include: {
            journey: {
              include: {
                route: {
                  include: {
                    sourceStation: true,
                    destinationStation: true,
                  },
                },
                train: true,
              },
            },
            seat: {
              include: {
                carriage: true,
              },
            },
          },
        },
        payments: true,
      },
    });
  }

  async lookupBooking(bookingCode: string, email: string, phone: string) {
    return prisma.booking.findFirst({
      where: {
        bookingCode,
        contactEmail: email,
        contactPhone: phone,
      },
      include: {
        tickets: {
          include: {
            journey: {
              include: {
                route: {
                  include: {
                    sourceStation: true,
                    destinationStation: true,
                  },
                },
                train: true,
              },
            },
            seat: {
              include: {
                carriage: true,
              },
            },
            refunds: true,
          },
        },
        payments: true,
      },
    });
  }

  async createBooking(bookingData: {
    userId?: number;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    journeyId: number;
    seatIds: number[];
    passengers: {
      passengerName: string;
      passengerIdCard: string;
      seatId: number;
      price: number;
    }[];
    totalAmount: number;
  }) {
    // We run a Prisma transaction to ensure seat holds are atomic and correct
    return prisma.$transaction(async (tx) => {
      // 1. Generate unique booking code
      const bookingCode = 'BK' + Math.floor(100000 + Math.random() * 900000).toString();

      // 2. Lock the seats for the journey. Check if they are already HELD or BOOKED.
      const now = new Date();
      const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

      const journeySeats = await tx.journeySeat.findMany({
        where: {
          journeyId: bookingData.journeyId,
          seatId: { in: bookingData.seatIds },
        },
      });

      for (const js of journeySeats) {
        if (
          js.status === JourneySeatStatus.BOOKED ||
          (js.status === JourneySeatStatus.HELD && js.holdExpiresAt && js.holdExpiresAt > now)
        ) {
          throw new Error(`Seat ${js.seatId} is already occupied or held.`);
        }
      }

      // 3. Create the booking in PENDING_PAYMENT status
      const booking = await tx.booking.create({
        data: {
          bookingCode,
          userId: bookingData.userId || null,
          contactName: bookingData.contactName,
          contactEmail: bookingData.contactEmail,
          contactPhone: bookingData.contactPhone,
          status: BookingStatus.PENDING_PAYMENT,
          totalAmount: bookingData.totalAmount,
        },
      });

      // 4. Update the JourneySeat records to HELD state
      await tx.journeySeat.updateMany({
        where: {
          journeyId: bookingData.journeyId,
          seatId: { in: bookingData.seatIds },
        },
        data: {
          status: JourneySeatStatus.HELD,
          heldByBookingId: booking.id,
          holdExpiresAt: tenMinutesLater,
        },
      });

      // 5. Create Pending Payment record
      await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: bookingData.totalAmount,
          status: PaymentStatus.PENDING,
        },
      });

      // 6. Create tickets (we keep them in VALID but they aren't fully confirmed until paid)
      // Actually, tickets can be created here, or after payment is complete. Let's pre-create tickets
      // but only fully activate them or display them when paid.
      // Wait, we can create the ticket info as part of the booking, and mark their pricing.
      for (const passenger of bookingData.passengers) {
        const ticketNumber = 'TK' + Math.floor(10000000 + Math.random() * 90000000).toString();
        await tx.ticket.create({
          data: {
            ticketNumber,
            bookingId: booking.id,
            journeyId: bookingData.journeyId,
            seatId: passenger.seatId,
            passengerName: passenger.passengerName,
            passengerIdCard: passenger.passengerIdCard,
            price: passenger.price,
            status: TicketStatus.VALID,
          },
        });
      }

      return booking;
    });
  }

  async processPayment(bookingId: number, success: boolean) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { tickets: true },
      });

      if (!booking) throw new Error('Booking not found');
      if (booking.status !== BookingStatus.PENDING_PAYMENT) {
        throw new Error(`Booking cannot be paid (current status: ${booking.status})`);
      }

      const transactionId = 'TXN' + Math.floor(10000000 + Math.random() * 90000000).toString();

      // Find the pending payment
      const payment = await tx.payment.findFirst({
        where: { bookingId, status: PaymentStatus.PENDING },
      });

      if (success) {
        // 1. Update Booking status to PAID
        const updatedBooking = await tx.booking.update({
          where: { id: bookingId },
          data: { status: BookingStatus.PAID },
        });

        // 2. Update Payment status to SUCCESS
        if (payment) {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: PaymentStatus.SUCCESS,
              transactionId,
            },
          });
        }

        // 3. Update JourneySeats to BOOKED
        // Get the journeyId from one of the tickets
        const firstTicket = booking.tickets[0];
        if (firstTicket) {
          const seatIds = booking.tickets.map(t => t.seatId);
          await tx.journeySeat.updateMany({
            where: {
              journeyId: firstTicket.journeyId,
              seatId: { in: seatIds },
            },
            data: {
              status: JourneySeatStatus.BOOKED,
              holdExpiresAt: null,
            },
          });
        }

        return updatedBooking;
      } else {
        // Payment failed
        const updatedBooking = await tx.booking.update({
          where: { id: bookingId },
          data: { status: BookingStatus.PAYMENT_FAILED },
        });

        if (payment) {
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: PaymentStatus.FAILED },
          });
        }

        // Release the seats back to AVAILABLE
        const firstTicket = booking.tickets[0];
        if (firstTicket) {
          const seatIds = booking.tickets.map(t => t.seatId);
          await tx.journeySeat.updateMany({
            where: {
              journeyId: firstTicket.journeyId,
              seatId: { in: seatIds },
            },
            data: {
              status: JourneySeatStatus.AVAILABLE,
              heldByBookingId: null,
              holdExpiresAt: null,
            },
          });
        }

        return updatedBooking;
      }
    });
  }

  async requestRefund(ticketId: number, otpCode: string) {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { booking: true },
    });

    if (!ticket) throw new Error('Ticket not found');
    if (ticket.status !== TicketStatus.VALID) throw new Error('Ticket is already cancelled or refunded');
    if (ticket.booking.status !== BookingStatus.PAID) throw new Error('Booking is not paid');

    // Create a pending refund record
    return prisma.refund.create({
      data: {
        ticketId,
        otpCode,
        status: 'PENDING',
        amount: ticket.price * 0.9, // 10% cancellation fee
      },
    });
  }

  async confirmRefund(refundId: number) {
    return prisma.$transaction(async (tx) => {
      const refund = await tx.refund.findUnique({
        where: { id: refundId },
        include: {
          ticket: {
            include: {
              booking: {
                include: {
                  tickets: true,
                },
              },
            },
          },
        },
      });

      if (!refund) throw new Error('Refund record not found');
      if (refund.status === 'COMPLETED') throw new Error('Refund is already completed');

      const ticket = refund.ticket;

      // 1. Update refund status
      await tx.refund.update({
        where: { id: refundId },
        data: { status: 'COMPLETED' },
      });

      // 2. Update Ticket status to CANCELLED
      await tx.ticket.update({
        where: { id: ticket.id },
        data: { status: TicketStatus.CANCELLED },
      });

      // 3. Release the seat for the journey
      await tx.journeySeat.updateMany({
        where: {
          journeyId: ticket.journeyId,
          seatId: ticket.seatId,
        },
        data: {
          status: JourneySeatStatus.AVAILABLE,
          heldByBookingId: null,
          holdExpiresAt: null,
        },
      });

      // 4. Check if all tickets in the booking are cancelled/refunded
      const allBookingTickets = ticket.booking.tickets;
      const allCancelled = allBookingTickets.every(
        (t) => t.id === ticket.id || t.status === TicketStatus.CANCELLED
      );

      // 5. Update Booking status to REFUNDED if all tickets are refunded, otherwise keep PAID (or mixed)
      if (allCancelled) {
        await tx.booking.update({
          where: { id: ticket.bookingId },
          data: { status: BookingStatus.REFUNDED },
        });
      }

      // 6. Record refund payment transaction
      await tx.payment.create({
        data: {
          bookingId: ticket.bookingId,
          amount: -refund.amount, // Negative amount for refund
          status: PaymentStatus.REFUNDED,
        },
      });

      return refund;
    });
  }

  // Admin and list APIs
  async findAll() {
    return prisma.booking.findMany({
      include: {
        user: { select: { name: true, email: true } },
        tickets: true,
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const bookingRepository = new BookingRepository();
