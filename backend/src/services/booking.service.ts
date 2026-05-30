import { bookingRepository } from '../repositories/booking.repository';
import { journeyRepository } from '../repositories/journey.repository';
import { otpService } from './otp.service';
import { prisma } from '../config/db';

export class BookingService {
  async book(bookingData: {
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
    }[];
  }) {
    // 1. Get journey base price and seat modifiers to compute total price and individual ticket prices
    const journey = await journeyRepository.findById(bookingData.journeyId);
    if (!journey) {
      throw new Error('Journey not found');
    }

    const journeySeats = await journeyRepository.findJourneySeats(bookingData.journeyId);
    
    let totalAmount = 0;
    const passengersWithPrice = bookingData.passengers.map(p => {
      const seatSeat = journeySeats.find(js => js.seatId === p.seatId);
      if (!seatSeat) {
        throw new Error(`Seat ${p.seatId} does not exist for this journey`);
      }

      const modifier = seatSeat.seat.priceModifier;
      const price = journey.basePrice * modifier;
      totalAmount += price;

      return {
        ...p,
        price,
      };
    });

    // 2. Delegate to repository
    return bookingRepository.createBooking({
      ...bookingData,
      passengers: passengersWithPrice,
      totalAmount,
    });
  }

  async pay(bookingCode: string, success: boolean) {
    const booking = await bookingRepository.findByCode(bookingCode);
    if (!booking) {
      throw new Error('Booking not found');
    }

    return bookingRepository.processPayment(booking.id, success);
  }

  async lookup(bookingCode: string, email: string, phone: string) {
    const booking = await bookingRepository.lookupBooking(bookingCode, email, phone);
    if (!booking) {
      throw new Error('No booking found matching the provided code, email, and phone number.');
    }
    return booking;
  }

  async requestRefund(ticketId: number, email: string) {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { booking: true },
    });

    if (!ticket) throw new Error('Ticket not found');
    if (ticket.booking.contactEmail !== email) {
      throw new Error('Email does not match the booking contact email');
    }

    // Generate mock OTP
    const otp = await otpService.generateOtp(ticket.booking.contactPhone);

    // Create a pending refund in database
    const refund = await bookingRepository.requestRefund(ticket.id, otp);
    
    return {
      refundId: refund.id,
      message: 'OTP has been generated. Use 123456 to confirm refund.',
    };
  }

  async confirmRefund(refundId: number, otp: string) {
    const refund = await prisma.refund.findUnique({
      where: { id: refundId },
      include: {
        ticket: {
          include: {
            booking: true,
          },
        },
      },
    });

    if (!refund) throw new Error('Refund record not found');

    const isValid = await otpService.verifyOtp(refund.ticket.booking.contactPhone, otp);
    if (!isValid) {
      throw new Error('Invalid OTP code. Please enter 123456 for testing.');
    }

    return bookingRepository.confirmRefund(refundId);
  }

  async listAll() {
    return bookingRepository.findAll();
  }
}

export const bookingService = new BookingService();
