import { prisma } from '../config/db';

export class StationRepository {
  async findAll() {
    return prisma.station.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: number) {
    return prisma.station.findUnique({
      where: { id },
    });
  }

  async create(data: any) {
    return prisma.station.create({ data });
  }

  async update(id: number, data: any) {
    return prisma.station.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    return prisma.station.delete({
      where: { id },
    });
  }
}

export const stationRepository = new StationRepository();
