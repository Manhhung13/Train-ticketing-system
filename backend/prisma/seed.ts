import { PrismaClient, Role, CarriageType, SeatType, JourneySeatStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean old data (in order of dependencies)
  await prisma.refund.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.journeySeat.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.journey.deleteMany({});
  await prisma.seat.deleteMany({});
  await prisma.carriage.deleteMany({});
  await prisma.train.deleteMany({});
  await prisma.route.deleteMany({});
  await prisma.station.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Users
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const userPassword = await bcrypt.hash('user123', salt);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@gmail.com',
      password: adminPassword,
      name: 'System Admin',
      phone: '0987654321',
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.create({
    data: {
      email: 'user@gmail.com',
      password: userPassword,
      name: 'Nguyen Van A',
      phone: '0123456789',
      role: Role.USER,
    },
  });

  console.log('Users seeded:', { admin: admin.email, user: user.email });

  // 3. Create Stations
  const stationsData = [
    { code: 'HAN', name: 'Ga Hà Nội', city: 'Hà Nội' },
    { code: 'SGN', name: 'Ga Sài Gòn', city: 'Hồ Chí Minh' },
    { code: 'DAD', name: 'Ga Đà Nẵng', city: 'Đà Nẵng' },
    { code: 'HUI', name: 'Ga Huế', city: 'Thừa Thiên Huế' },
    { code: 'NHA', name: 'Ga Nha Trang', city: 'Khánh Hòa' },
  ];

  const stations = [];
  for (const item of stationsData) {
    const station = await prisma.station.create({ data: item });
    stations.push(station);
  }
  console.log(`Seeded ${stations.length} stations.`);

  // 4. Create Routes
  // HAN <-> SGN, HAN <-> DAD, DAD <-> SGN
  const routesData = [
    { sourceCode: 'HAN', destCode: 'SGN', distance: 1726, duration: 1800 }, // 30 hours
    { sourceCode: 'SGN', destCode: 'HAN', distance: 1726, duration: 1800 },
    { sourceCode: 'HAN', destCode: 'DAD', distance: 791, duration: 900 },   // 15 hours
    { sourceCode: 'DAD', destCode: 'HAN', distance: 791, duration: 900 },
    { sourceCode: 'DAD', destCode: 'SGN', distance: 935, duration: 1020 },  // 17 hours
    { sourceCode: 'SGN', destCode: 'DAD', distance: 935, duration: 1020 },
  ];

  const routes = [];
  for (const r of routesData) {
    const src = stations.find(s => s.code === r.sourceCode);
    const dest = stations.find(s => s.code === r.destCode);
    if (src && dest) {
      const route = await prisma.route.create({
        data: {
          sourceStationId: src.id,
          destinationStationId: dest.id,
          distance: r.distance,
          estimatedDuration: r.duration,
        },
      });
      routes.push(route);
    }
  }
  console.log(`Seeded ${routes.length} routes.`);

  // 5. Create Trains, Carriages, and Seats
  const trainsData = [
    { code: 'SE1', name: 'Thống Nhất SE1' },
    { code: 'SE2', name: 'Thống Nhất SE2' },
    { code: 'SE3', name: 'Thống Nhất SE3' },
  ];

  const trains = [];
  for (const t of trainsData) {
    const train = await prisma.train.create({ data: { code: t.code, name: t.name, status: 'ACTIVE' } });
    trains.push(train);

    // Create 3 Carriages for each train: Car 1 (Seating), Car 2 (Seating VIP), Car 3 (Sleeper)
    const carriagesData = [
      { name: 'Toa 1 - Ngồi mềm', type: CarriageType.SEATING, totalSeats: 16 },
      { name: 'Toa 2 - Ngồi VIP', type: CarriageType.SEATING, totalSeats: 12 },
      { name: 'Toa 3 - Giường nằm', type: CarriageType.SLEEPER, totalSeats: 8 },
    ];

    for (const c of carriagesData) {
      const carriage = await prisma.carriage.create({
        data: {
          trainId: train.id,
          name: c.name,
          type: c.type,
          totalSeats: c.totalSeats,
        },
      });

      // Create Seats
      for (let sNum = 1; sNum <= c.totalSeats; sNum++) {
        const isVip = c.type === CarriageType.SLEEPER || (c.type === CarriageType.SEATING && sNum <= 6);
        await prisma.seat.create({
          data: {
            carriageId: carriage.id,
            seatNumber: `${c.name.split(' ')[1]}-${sNum}`, // E.g., "1-1", "2-3"
            type: isVip ? SeatType.VIP : SeatType.STANDARD,
            priceModifier: isVip ? 1.4 : 1.0,
          },
        });
      }
    }
  }
  console.log(`Seeded ${trains.length} trains, carriages, and seats.`);

  // 6. Create Journeys
  // We need journeys for today and tomorrow
  const today = new Date();
  today.setHours(8, 0, 0, 0);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(14, 0, 0, 0);

  const journeysData = [
    { trainCode: 'SE1', routeIndex: 0, departure: today, basePrice: 800000 }, // HAN -> SGN today
    { trainCode: 'SE2', routeIndex: 1, departure: today, basePrice: 800000 }, // SGN -> HAN today
    { trainCode: 'SE3', routeIndex: 2, departure: tomorrow, basePrice: 500000 }, // HAN -> DAD tomorrow
  ];

  for (const j of journeysData) {
    const train = trains.find(t => t.code === j.trainCode);
    const route = routes[j.routeIndex];
    if (train && route) {
      const arrival = new Date(j.departure.getTime() + route.estimatedDuration * 60000);
      const journey = await prisma.journey.create({
        data: {
          trainId: train.id,
          routeId: route.id,
          departureTime: j.departure,
          arrivalTime: arrival,
          basePrice: j.basePrice,
        },
      });

      // 7. Seed JourneySeats (Seat Inventory for this Journey)
      // Retrieve all seats for this train
      const carriages = await prisma.carriage.findMany({
        where: { trainId: train.id },
        include: { seats: true },
      });

      for (const carriage of carriages) {
        for (const seat of carriage.seats) {
          await prisma.journeySeat.create({
            data: {
              journeyId: journey.id,
              seatId: seat.id,
              status: JourneySeatStatus.AVAILABLE,
            },
          });
        }
      }
    }
  }

  console.log('Seeded journeys and journey seat inventories successfully.');
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
