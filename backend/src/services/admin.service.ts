import { prisma } from "../config/db";
import {
  CarriageType,
  JourneySeatStatus,
  Prisma,
  SeatType,
} from "@prisma/client";

type TxClient = Prisma.TransactionClient;

export class AdminService {
  async getDashboardStats() {
    const payments = await prisma.payment.findMany({
      where: { status: "SUCCESS" },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    const ticketsCount = await prisma.ticket.count({
      where: { status: "VALID" },
    });

    const activeTrains = await prisma.train.count({
      where: { status: "ACTIVE" },
    });

    const stationsCount = await prisma.station.count();

    const bookings = await prisma.booking.findMany({
      select: { status: true },
    });

    const statusCounts: Record<string, number> = {
      PENDING_PAYMENT: 0,
      PAID: 0,
      PAYMENT_FAILED: 0,
      CANCELLED: 0,
      EXPIRED: 0,
      REFUNDED: 0,
    };

    bookings.forEach((b) => {
      statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
    });

    const recentBookings = await prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        tickets: true,
      },
    });

    return {
      stats: {
        totalRevenue,
        ticketsCount,
        activeTrains,
        stationsCount,
      },
      statusCounts,
      recentBookings,
    };
  }

  // --- STATIONS CRUD ---
  async getStations() {
    return prisma.station.findMany({
      orderBy: { name: "asc" },
    });
  }

  async createStation(data: { code: string; name: string; city: string }) {
    return prisma.station.create({
      data: {
        code: data.code.trim().toUpperCase(),
        name: data.name.trim(),
        city: data.city.trim(),
      },
    });
  }

  async updateStation(
    id: number,
    data: Partial<{
      code: string;
      name: string;
      city: string;
    }>,
  ) {
    const updateData: Prisma.StationUpdateInput = {};

    if (data.code !== undefined) {
      updateData.code = data.code.trim().toUpperCase();
    }

    if (data.name !== undefined) {
      updateData.name = data.name.trim();
    }

    if (data.city !== undefined) {
      updateData.city = data.city.trim();
    }

    return prisma.station.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteStation(id: number) {
    return prisma.station.delete({
      where: { id },
    });
  }

  // --- ROUTES CRUD ---
  async getRoutes() {
    return prisma.route.findMany({
      include: {
        sourceStation: true,
        destinationStation: true,
      },
      orderBy: {
        id: "desc",
      },
    });
  }

  async createRoute(data: {
    sourceStationId: number;
    destinationStationId: number;
    distance: number;
    estimatedDuration: number;
  }) {
    const sourceStationId = Number(data.sourceStationId);
    const destinationStationId = Number(data.destinationStationId);
    const distance = Number(data.distance);
    const estimatedDuration = Number(data.estimatedDuration);

    if (!sourceStationId || !destinationStationId) {
      throw new Error("Vui lòng chọn ga đi và ga đến.");
    }

    if (sourceStationId === destinationStationId) {
      throw new Error("Ga đi và ga đến không được trùng nhau.");
    }

    if (distance <= 0) {
      throw new Error("Khoảng cách tuyến đường phải lớn hơn 0.");
    }

    if (estimatedDuration <= 0) {
      throw new Error("Thời gian dự kiến phải lớn hơn 0 phút.");
    }

    return prisma.route.create({
      data: {
        sourceStationId,
        destinationStationId,
        distance,
        estimatedDuration,
      },
    });
  }

  async updateRoute(
    id: number,
    data: Partial<{
      sourceStationId: number;
      destinationStationId: number;
      distance: number;
      estimatedDuration: number;
    }>,
  ) {
    const currentRoute = await prisma.route.findUnique({
      where: { id },
    });

    if (!currentRoute) {
      throw new Error("Tuyến đường không tồn tại.");
    }

    const nextSourceStationId =
      data.sourceStationId !== undefined
        ? Number(data.sourceStationId)
        : currentRoute.sourceStationId;

    const nextDestinationStationId =
      data.destinationStationId !== undefined
        ? Number(data.destinationStationId)
        : currentRoute.destinationStationId;

    const nextDistance =
      data.distance !== undefined
        ? Number(data.distance)
        : currentRoute.distance;

    const nextEstimatedDuration =
      data.estimatedDuration !== undefined
        ? Number(data.estimatedDuration)
        : currentRoute.estimatedDuration;

    if (nextSourceStationId === nextDestinationStationId) {
      throw new Error("Ga đi và ga đến không được trùng nhau.");
    }

    if (nextDistance <= 0) {
      throw new Error("Khoảng cách tuyến đường phải lớn hơn 0.");
    }

    if (nextEstimatedDuration <= 0) {
      throw new Error("Thời gian dự kiến phải lớn hơn 0 phút.");
    }

    return prisma.route.update({
      where: { id },
      data: {
        sourceStationId: nextSourceStationId,
        destinationStationId: nextDestinationStationId,
        distance: nextDistance,
        estimatedDuration: nextEstimatedDuration,
      },
    });
  }

  async deleteRoute(id: number) {
    return prisma.route.delete({
      where: { id },
    });
  }

  // --- TRAINS CRUD ---
  async getTrains() {
    return prisma.train.findMany({
      include: {
        carriages: {
          include: {
            seats: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });
  }

  async createTrain(data: { code: string; name: string; status?: string }) {
    const code = data.code.trim().toUpperCase();
    const name = data.name.trim();
    const status = data.status?.trim().toUpperCase() || "ACTIVE";

    if (!code) {
      throw new Error("Mã tàu không được để trống.");
    }

    if (!name) {
      throw new Error("Tên tàu không được để trống.");
    }

    return prisma.train.create({
      data: {
        code,
        name,
        status,
      },
    });
  }

  async updateTrain(
    id: number,
    data: Partial<{
      code: string;
      name: string;
      status: string;
    }>,
  ) {
    const updateData: Prisma.TrainUpdateInput = {};

    if (data.code !== undefined) {
      updateData.code = data.code.trim().toUpperCase();
    }

    if (data.name !== undefined) {
      updateData.name = data.name.trim();
    }

    if (data.status !== undefined) {
      updateData.status = data.status.trim().toUpperCase();
    }

    return prisma.train.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteTrain(id: number) {
    return prisma.train.delete({
      where: { id },
    });
  }

  // --- CARRIAGES CRUD ---
  async getCarriages() {
    return prisma.carriage.findMany({
      include: {
        train: true,
        seats: true,
      },
      orderBy: {
        id: "desc",
      },
    });
  }

  async createCarriage(data: {
    trainId: number;
    name: string;
    type: CarriageType;
    totalSeats: number;
  }) {
    const trainId = Number(data.trainId);
    const name = data.name.trim();
    const type = data.type;
    const totalSeats = Number(data.totalSeats);

    if (!trainId) {
      throw new Error("Vui lòng chọn đoàn tàu.");
    }

    if (!name) {
      throw new Error("Tên toa không được để trống.");
    }

    if (totalSeats <= 0) {
      throw new Error("Số ghế phải lớn hơn 0.");
    }

    return prisma.$transaction(async (tx) => {
      const train = await tx.train.findUnique({
        where: { id: trainId },
      });

      if (!train) {
        throw new Error("Đoàn tàu không tồn tại.");
      }

      const carriage = await tx.carriage.create({
        data: {
          trainId,
          name,
          type,
          totalSeats,
        },
      });

      const seatsData: Prisma.SeatCreateManyInput[] = [];

      for (let sNum = 1; sNum <= totalSeats; sNum++) {
        const isVip =
          type === CarriageType.SLEEPER ||
          (type === CarriageType.SEATING && sNum <= 6);

        seatsData.push({
          carriageId: carriage.id,
          seatNumber: `${name}-${sNum}`,
          type: isVip ? SeatType.VIP : SeatType.STANDARD,
          priceModifier: isVip ? 1.4 : 1.0,
        });
      }

      if (seatsData.length > 0) {
        await tx.seat.createMany({
          data: seatsData,
        });
      }

      return tx.carriage.findUnique({
        where: { id: carriage.id },
        include: {
          train: true,
          seats: true,
        },
      });
    });
  }

  async updateCarriage(
    id: number,
    data: Partial<{
      trainId: number;
      name: string;
      type: CarriageType;
      totalSeats: number;
    }>,
  ) {
    const currentCarriage = await prisma.carriage.findUnique({
      where: { id },
      include: {
        seats: true,
      },
    });

    if (!currentCarriage) {
      throw new Error("Toa tàu không tồn tại.");
    }

    if (
      data.totalSeats !== undefined &&
      Number(data.totalSeats) < currentCarriage.seats.length
    ) {
      throw new Error(
        "Không thể giảm tổng số ghế nhỏ hơn số ghế đã tạo hiện tại.",
      );
    }

    const updateData: Prisma.CarriageUpdateInput = {};

    if (data.trainId !== undefined) {
      updateData.train = {
        connect: { id: Number(data.trainId) },
      };
    }

    if (data.name !== undefined) {
      updateData.name = data.name.trim();
    }

    if (data.type !== undefined) {
      updateData.type = data.type;
    }

    if (data.totalSeats !== undefined) {
      updateData.totalSeats = Number(data.totalSeats);
    }

    return prisma.carriage.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteCarriage(id: number) {
    return prisma.carriage.delete({
      where: { id },
    });
  }

  // --- SEATS CRUD ---
  async getSeatsByCarriage(carriageId: number) {
    return prisma.seat.findMany({
      where: {
        carriageId: Number(carriageId),
      },
      orderBy: {
        seatNumber: "asc",
      },
    });
  }

  // --- JOURNEYS CRUD ---
  async getJourneys() {
    return prisma.journey.findMany({
      include: {
        train: true,
        route: {
          include: {
            sourceStation: true,
            destinationStation: true,
          },
        },
      },
      orderBy: {
        departureTime: "desc",
      },
    });
  }

  private parseDate(value: string | Date, fieldName: string) {
    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new Error(`${fieldName} không hợp lệ.`);
    }

    return date;
  }

  private async validateJourneyBusinessRules(
    tx: TxClient,
    data: {
      trainId: number;
      routeId: number;
      departureTime: Date;
      arrivalTime: Date;
      basePrice: number;
    },
    ignoreJourneyId?: number,
  ) {
    const { trainId, routeId, departureTime, arrivalTime, basePrice } = data;

    const MIN_TURNAROUND_MINUTES = 30;
    const bufferMs = MIN_TURNAROUND_MINUTES * 60 * 1000;

    if (!trainId || !routeId) {
      throw new Error("Vui lòng chọn đoàn tàu và tuyến đường.");
    }

    if (departureTime >= arrivalTime) {
      throw new Error("Giờ khởi hành phải nhỏ hơn giờ đến.");
    }

    if (departureTime < new Date()) {
      throw new Error(
        "Không thể tạo hoặc sửa chuyến đi về thời gian trong quá khứ.",
      );
    }

    if (basePrice <= 0) {
      throw new Error("Giá vé cơ bản phải lớn hơn 0.");
    }

    const train = await tx.train.findUnique({
      where: { id: trainId },
    });

    if (!train) {
      throw new Error("Đoàn tàu không tồn tại.");
    }

    if (train.status !== "ACTIVE") {
      throw new Error(`Đoàn tàu ${train.name} hiện không hoạt động.`);
    }

    const route = await tx.route.findUnique({
      where: { id: routeId },
      include: {
        sourceStation: true,
        destinationStation: true,
      },
    });

    if (!route) {
      throw new Error("Tuyến đường không tồn tại.");
    }

    if (route.sourceStationId === route.destinationStationId) {
      throw new Error("Ga đi và ga đến không được trùng nhau.");
    }

    /**
     * Rule 1:
     * Cùng một đoàn tàu không được có 2 chuyến trùng thời gian.
     * Có thêm buffer 30 phút để quay đầu, vệ sinh, chuẩn bị chuyến sau.
     */
    const conflictJourney = await tx.journey.findFirst({
      where: {
        trainId,
        ...(ignoreJourneyId ? { id: { not: ignoreJourneyId } } : {}),
        departureTime: {
          lt: new Date(arrivalTime.getTime() + bufferMs),
        },
        arrivalTime: {
          gt: new Date(departureTime.getTime() - bufferMs),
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
      },
    });

    if (conflictJourney) {
      throw new Error(
        `Đoàn tàu ${conflictJourney.train.name} đã có chuyến ` +
          `${conflictJourney.route.sourceStation.code} → ${conflictJourney.route.destinationStation.code} ` +
          `từ ${conflictJourney.departureTime.toLocaleString("vi-VN")} ` +
          `đến ${conflictJourney.arrivalTime.toLocaleString("vi-VN")}. ` +
          `Không thể tạo/sửa chuyến mới bị trùng lịch hoặc quá sát giờ.`,
      );
    }

    /**
     * Rule 2:
     * Chuyến trước kết thúc ở ga nào thì chuyến tiếp theo phải khởi hành từ ga đó.
     */
    const previousJourney = await tx.journey.findFirst({
      where: {
        trainId,
        ...(ignoreJourneyId ? { id: { not: ignoreJourneyId } } : {}),
        arrivalTime: {
          lte: new Date(departureTime.getTime() - bufferMs),
        },
      },
      include: {
        route: {
          include: {
            sourceStation: true,
            destinationStation: true,
          },
        },
      },
      orderBy: {
        arrivalTime: "desc",
      },
    });

    if (
      previousJourney &&
      previousJourney.route.destinationStationId !== route.sourceStationId
    ) {
      throw new Error(
        `Sai vị trí tàu. Chuyến trước của tàu kết thúc tại ` +
          `${previousJourney.route.destinationStation.name}, ` +
          `nên chuyến tiếp theo phải khởi hành từ ga đó. ` +
          `Hiện bạn đang chọn ga đi là ${route.sourceStation.name}.`,
      );
    }

    /**
     * Rule 3:
     * Nếu đã có chuyến sau, chuyến hiện tại phải kết thúc đúng ga
     * mà chuyến sau sẽ khởi hành.
     */
    const nextJourney = await tx.journey.findFirst({
      where: {
        trainId,
        ...(ignoreJourneyId ? { id: { not: ignoreJourneyId } } : {}),
        departureTime: {
          gte: new Date(arrivalTime.getTime() + bufferMs),
        },
      },
      include: {
        route: {
          include: {
            sourceStation: true,
            destinationStation: true,
          },
        },
      },
      orderBy: {
        departureTime: "asc",
      },
    });

    if (
      nextJourney &&
      nextJourney.route.sourceStationId !== route.destinationStationId
    ) {
      throw new Error(
        `Sai vị trí tàu. Sau chuyến này, tàu đã có chuyến tiếp theo khởi hành từ ` +
          `${nextJourney.route.sourceStation.name}. ` +
          `Vì vậy chuyến hiện tại phải kết thúc tại ga đó. ` +
          `Hiện bạn đang chọn ga đến là ${route.destinationStation.name}.`,
      );
    }

    return { train, route };
  }

  async createJourney(data: {
    trainId: number;
    routeId: number;
    departureTime: string;
    arrivalTime: string;
    basePrice: number;
  }) {
    const trainId = Number(data.trainId);
    const routeId = Number(data.routeId);
    const basePrice = Number(data.basePrice);
    const departureTime = this.parseDate(data.departureTime, "Giờ khởi hành");
    const arrivalTime = this.parseDate(data.arrivalTime, "Giờ đến");

    return prisma.$transaction(async (tx) => {
      await this.validateJourneyBusinessRules(tx, {
        trainId,
        routeId,
        departureTime,
        arrivalTime,
        basePrice,
      });

      const journey = await tx.journey.create({
        data: {
          trainId,
          routeId,
          departureTime,
          arrivalTime,
          basePrice,
        },
      });

      const carriages = await tx.carriage.findMany({
        where: { trainId },
        include: {
          seats: true,
        },
      });

      const journeySeatsData: Prisma.JourneySeatCreateManyInput[] = [];

      for (const carriage of carriages) {
        for (const seat of carriage.seats) {
          journeySeatsData.push({
            journeyId: journey.id,
            seatId: seat.id,
            status: JourneySeatStatus.AVAILABLE,
          });
        }
      }

      if (journeySeatsData.length > 0) {
        await tx.journeySeat.createMany({
          data: journeySeatsData,
          skipDuplicates: true,
        });
      }

      return tx.journey.findUnique({
        where: { id: journey.id },
        include: {
          train: true,
          route: {
            include: {
              sourceStation: true,
              destinationStation: true,
            },
          },
          journeySeats: {
            include: {
              seat: true,
            },
          },
        },
      });
    });
  }

  async updateJourney(
    id: number,
    data: Partial<{
      trainId: number;
      routeId: number;
      departureTime: string;
      arrivalTime: string;
      basePrice: number;
    }>,
  ) {
    return prisma.$transaction(async (tx) => {
      const currentJourney = await tx.journey.findUnique({
        where: { id },
      });

      if (!currentJourney) {
        throw new Error("Chuyến đi không tồn tại.");
      }

      /**
       * Trong schema của bạn, Ticket liên kết trực tiếp với Journey qua journeyId.
       * Nếu đã có vé VALID thì không cho sửa tàu/tuyến/giờ.
       */
      const validTicketsCount = await tx.ticket.count({
        where: {
          journeyId: id,
          status: "VALID",
        },
      });

      const isChangingCriticalInfo =
        data.trainId !== undefined ||
        data.routeId !== undefined ||
        data.departureTime !== undefined ||
        data.arrivalTime !== undefined;

      if (validTicketsCount > 0 && isChangingCriticalInfo) {
        throw new Error(
          "Chuyến đi đã có vé hợp lệ. Không thể sửa đoàn tàu, tuyến đường hoặc thời gian.",
        );
      }

      const nextTrainId =
        data.trainId !== undefined
          ? Number(data.trainId)
          : currentJourney.trainId;

      const nextRouteId =
        data.routeId !== undefined
          ? Number(data.routeId)
          : currentJourney.routeId;

      const nextDepartureTime =
        data.departureTime !== undefined
          ? this.parseDate(data.departureTime, "Giờ khởi hành")
          : currentJourney.departureTime;

      const nextArrivalTime =
        data.arrivalTime !== undefined
          ? this.parseDate(data.arrivalTime, "Giờ đến")
          : currentJourney.arrivalTime;

      const nextBasePrice =
        data.basePrice !== undefined
          ? Number(data.basePrice)
          : currentJourney.basePrice;

      await this.validateJourneyBusinessRules(
        tx,
        {
          trainId: nextTrainId,
          routeId: nextRouteId,
          departureTime: nextDepartureTime,
          arrivalTime: nextArrivalTime,
          basePrice: nextBasePrice,
        },
        id,
      );

      const updateData: Prisma.JourneyUpdateInput = {};

      if (data.trainId !== undefined) {
        updateData.train = {
          connect: { id: Number(data.trainId) },
        };
      }

      if (data.routeId !== undefined) {
        updateData.route = {
          connect: { id: Number(data.routeId) },
        };
      }

      if (data.departureTime !== undefined) {
        updateData.departureTime = this.parseDate(
          data.departureTime,
          "Giờ khởi hành",
        );
      }

      if (data.arrivalTime !== undefined) {
        updateData.arrivalTime = this.parseDate(data.arrivalTime, "Giờ đến");
      }

      if (data.basePrice !== undefined) {
        updateData.basePrice = Number(data.basePrice);
      }

      return tx.journey.update({
        where: { id },
        data: updateData,
        include: {
          train: true,
          route: {
            include: {
              sourceStation: true,
              destinationStation: true,
            },
          },
        },
      });
    });
  }

  async deleteJourney(id: number) {
    return prisma.$transaction(async (tx) => {
      const journey = await tx.journey.findUnique({
        where: { id },
      });

      if (!journey) {
        throw new Error("Chuyến đi không tồn tại.");
      }

      /**
       * Schema TicketStatus của bạn chỉ có VALID và CANCELLED.
       * Nếu còn vé VALID thì không được xóa chuyến.
       */
      const validTicketsCount = await tx.ticket.count({
        where: {
          journeyId: id,
          status: "VALID",
        },
      });

      if (validTicketsCount > 0) {
        throw new Error("Chuyến đi đã có vé hợp lệ. Không thể xóa chuyến này.");
      }

      await tx.journeySeat.deleteMany({
        where: {
          journeyId: id,
        },
      });

      return tx.journey.delete({
        where: { id },
      });
    });
  }

  // --- PAYMENTS & REFUNDS LIST ---
  async getPayments() {
    return prisma.payment.findMany({
      include: {
        booking: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getRefunds() {
    return prisma.refund.findMany({
      include: {
        ticket: {
          include: {
            booking: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}

export const adminService = new AdminService();
