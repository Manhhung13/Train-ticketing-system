import { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';

export class BookingController {
  async create(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const bookingData = {
        ...req.body,
        userId: user ? user.id : undefined,
      };

      const result = await bookingService.book(bookingData);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Booking creation failed' });
    }
  }

  async pay(req: Request, res: Response) {
    try {
      const { bookingCode, success } = req.body;
      const result = await bookingService.pay(bookingCode, success);
      res.status(200).json({
        message: success ? 'Payment successfully completed' : 'Payment failed',
        booking: result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Payment processing failed' });
    }
  }

  async lookup(req: Request, res: Response) {
    try {
      const { bookingCode, email, phone } = req.query;
      const result = await bookingService.lookup(
        String(bookingCode),
        String(email),
        String(phone)
      );
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Booking lookup failed' });
    }
  }

  async requestRefund(req: Request, res: Response) {
    try {
      const { ticketId, email } = req.body;
      const result = await bookingService.requestRefund(Number(ticketId), String(email));
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Refund request failed' });
    }
  }

  async confirmRefund(req: Request, res: Response) {
    try {
      const { refundId, otp } = req.body;
      const result = await bookingService.confirmRefund(Number(refundId), String(otp));
      res.status(200).json({
        message: 'Refund processed successfully',
        refund: result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Refund confirmation failed' });
    }
  }
}

export const bookingController = new BookingController();
