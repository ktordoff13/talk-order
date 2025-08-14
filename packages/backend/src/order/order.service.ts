import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';
import { 
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderWithItems,
  OrderFilterRequest,
  PaginatedResponse
} from '../types/api.types';
import { convertPrismaOrderToAPI } from '../utils/type-conversion.utils';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateOrderRequest): Promise<OrderWithItems> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: data.restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${data.restaurantId} not found`);
    }

    const order = await this.prisma.order.create({
      data: {
        restaurantId: data.restaurantId,
        sessionId: data.sessionId,
        transcript: data.transcript,
        status: OrderStatus.IN_PROGRESS,
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                modifiers: true,
              },
            },
          },
        },
      },
    });

    return convertPrismaOrderToAPI(order) as OrderWithItems;
  }

  async findAll(filter: OrderFilterRequest): Promise<PaginatedResponse<OrderWithItems>> {
    const page = filter.page || 1;
    const limit = filter.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      restaurantId: filter.restaurantId,
    };

    if (filter.status && filter.status.length > 0) {
      where.status = { in: filter.status };
    }

    if (filter.dateFrom || filter.dateTo) {
      where.createdAt = {};
      if (filter.dateFrom) {
        where.createdAt.gte = filter.dateFrom;
      }
      if (filter.dateTo) {
        where.createdAt.lte = filter.dateTo;
      }
    }

    if (filter.minAmount !== undefined || filter.maxAmount !== undefined) {
      where.totalAmount = {};
      if (filter.minAmount !== undefined) {
        where.totalAmount.gte = filter.minAmount;
      }
      if (filter.maxAmount !== undefined) {
        where.totalAmount.lte = filter.maxAmount;
      }
    }

    if (filter.sessionId) {
      where.sessionId = filter.sessionId;
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              menuItem: {
                include: {
                  modifiers: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders.map(o => convertPrismaOrderToAPI(o)) as OrderWithItems[],
      total,
      page,
      limit,
      hasNext: skip + limit < total,
      hasPrev: page > 1,
    };
  }

  async findOne(id: string): Promise<OrderWithItems> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                modifiers: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return convertPrismaOrderToAPI(order) as OrderWithItems;
  }

  async update(id: string, data: UpdateOrderRequest): Promise<OrderWithItems> {
    const existingOrder = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    // Calculate total amount if items are provided
    let totalAmount = Number(existingOrder.totalAmount);
    if (data.items) {
      totalAmount = 0;
      for (const item of data.items) {
        const menuItem = await this.prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
        });
        if (menuItem) {
          let itemPrice = Number(menuItem.price) * item.quantity;
          if (item.modifications) {
            for (const mod of item.modifications) {
              itemPrice += Number(mod.priceAdjustment) * item.quantity;
            }
          }
          totalAmount += itemPrice;
        }
      }
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        ...(data.status && { status: data.status }),
        ...(data.specialInstructions && { specialInstructions: data.specialInstructions }),
        ...(data.transcript && { transcript: data.transcript }),
        totalAmount,
        ...(data.status === OrderStatus.COMPLETED && { completedAt: new Date() }),
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                modifiers: true,
              },
            },
          },
        },
      },
    });

    // Update order items if provided
    if (data.items) {
      // Delete existing items
      await this.prisma.orderItem.deleteMany({
        where: { orderId: id },
      });

      // Create new items
      for (const item of data.items) {
        const menuItem = await this.prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
        });
        
        if (menuItem) {
          let itemPrice = Number(menuItem.price) * item.quantity;
          if (item.modifications) {
            for (const mod of item.modifications) {
              itemPrice += Number(mod.priceAdjustment) * item.quantity;
            }
          }

          await this.prisma.orderItem.create({
            data: {
              orderId: id,
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              modifications: JSON.stringify(item.modifications || []),
              originalTranscript: item.originalTranscript,
              price: itemPrice,
            },
          });
        }
      }
    }

    return this.findOne(id);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<OrderWithItems> {
    const existingOrder = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        status,
        ...(status === OrderStatus.COMPLETED && { completedAt: new Date() }),
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                modifiers: true,
              },
            },
          },
        },
      },
    });

    return convertPrismaOrderToAPI(updatedOrder) as OrderWithItems;
  }

  async remove(id: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    await this.prisma.order.delete({
      where: { id },
    });
  }

  async getOrderQueue(restaurantId: string): Promise<OrderWithItems[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        restaurantId,
        status: {
          in: [OrderStatus.IN_PROGRESS, OrderStatus.PENDING_REVIEW, OrderStatus.CONFIRMED],
        },
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                modifiers: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return orders.map(o => convertPrismaOrderToAPI(o)) as OrderWithItems[];
  }
}