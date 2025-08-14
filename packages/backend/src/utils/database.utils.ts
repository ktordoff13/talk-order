/**
 * Database utility functions for the Talk-Order system
 */

import { PrismaClient } from '@prisma/client';
import {
  MenuData,
  CategoryWithItems,
  MenuItemWithModifiers,
  OrderWithItems,
  ModifierType as AppModifierType,
  OrderStatus as AppOrderStatus,
  SessionStatus as AppSessionStatus,
  Modification
} from '../types';

const prisma = new PrismaClient();

// Define SessionData type locally since it's not in the main types
interface SessionData {
  id: string;
  restaurantId: string;
  staffMemberId: string | null;
  status: string;
  audioStream: string | null;
  startedAt: Date;
  lastActivity: Date;
  orders: OrderWithItems[];
}

// Helper function to convert Prisma enum to app enum
function convertModifierType(prismaType: any): AppModifierType {
  return prismaType as AppModifierType;
}

function convertOrderStatus(prismaStatus: any): AppOrderStatus {
  return prismaStatus as AppOrderStatus;
}

function convertSessionStatus(prismaStatus: any): AppSessionStatus {
  return prismaStatus as AppSessionStatus;
}

// Helper function to parse JSON modifications
function parseModifications(jsonData: any): Modification[] {
  if (!jsonData) return [];
  if (Array.isArray(jsonData)) return jsonData;
  try {
    const parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Get a complete menu with all categories and items for a restaurant
 */
export async function getCompleteMenu(restaurantId: string): Promise<MenuData | null> {
  const menu = await prisma.menu.findFirst({
    where: {
      restaurantId,
      active: true,
    },
    include: {
      categories: {
        include: {
          items: {
            include: {
              modifiers: true,
            },
            where: {
              inStock: true,
            },
          },
        },
        orderBy: {
          displayOrder: 'asc',
        },
      },
    },
  });

  if (!menu) return null;

  // Convert Prisma types to our interface types
  const categories: CategoryWithItems[] = menu.categories.map(category => ({
    ...category,
    items: category.items.map(item => ({
      ...item,
      price: Number(item.price),
      modifiers: item.modifiers.map(modifier => ({
        ...modifier,
        priceAdjustment: Number(modifier.priceAdjustment),
        type: convertModifierType(modifier.type),
      })),
    })),
  }));

  return {
    id: menu.id,
    name: menu.name,
    categories,
  };
}

/**
 * Search menu items by name or alias with fuzzy matching
 */
export async function searchMenuItems(
  restaurantId: string,
  query: string,
  includeOutOfStock = false
): Promise<MenuItemWithModifiers[]> {
  const menu = await prisma.menu.findFirst({
    where: { restaurantId, active: true },
  });

  if (!menu) return [];

  const items = await prisma.menuItem.findMany({
    where: {
      category: {
        menuId: menu.id,
      },
      AND: [
        {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { aliases: { has: query.toLowerCase() } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        includeOutOfStock ? {} : { inStock: true },
      ],
    },
    include: {
      modifiers: true,
      category: true,
    },
  });

  // Convert Prisma types to our interface types
  return items.map(item => ({
    ...item,
    price: Number(item.price),
    modifiers: item.modifiers.map(modifier => ({
      ...modifier,
      priceAdjustment: Number(modifier.priceAdjustment),
      type: convertModifierType(modifier.type),
    })),
  }));
}

/**
 * Get an order with all related data
 */
export async function getOrderWithItems(orderId: string): Promise<OrderWithItems | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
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
      restaurant: true,
      session: true,
    },
  });

  if (!order) return null;

  // Convert Prisma types to our interface types
  return {
    ...order,
    totalAmount: Number(order.totalAmount),
    status: convertOrderStatus(order.status),
    restaurant: order.restaurant ? {
      ...order.restaurant,
      settings: order.restaurant.settings as any,
    } : undefined,
    session: order.session ? {
      ...order.session,
      status: convertSessionStatus(order.session.status),
    } : undefined,
    items: order.items.map(item => ({
      ...item,
      price: Number(item.price),
      confidenceScore: Number(item.confidenceScore),
      modifications: parseModifications(item.modifications),
      menuItem: {
        ...item.menuItem,
        price: Number(item.menuItem.price),
        modifiers: item.menuItem.modifiers.map(modifier => ({
          ...modifier,
          priceAdjustment: Number(modifier.priceAdjustment),
          type: convertModifierType(modifier.type),
        })),
      },
    })),
  };
}

/**
 * Get active session with current orders
 */
export async function getActiveSession(restaurantId: string): Promise<SessionData | null> {
  const session = await prisma.orderSession.findFirst({
    where: {
      restaurantId,
      status: 'ACTIVE',
    },
    include: {
      orders: {
        include: {
          items: {
            include: {
              menuItem: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  });

  if (!session) return null;

  // Convert Prisma types to our interface types
  return {
    ...session,
    status: convertSessionStatus(session.status),
    orders: session.orders.map(order => ({
      ...order,
      totalAmount: Number(order.totalAmount),
      status: convertOrderStatus(order.status),
      items: order.items.map(item => ({
        ...item,
        price: Number(item.price),
        confidenceScore: Number(item.confidenceScore),
        modifications: parseModifications(item.modifications),
        menuItem: {
          ...item.menuItem,
          price: Number(item.menuItem.price),
        },
      })),
    })),
  };
}

/**
 * Create a new order session
 */
export async function createOrderSession(
  restaurantId: string,
  staffMemberId?: string
): Promise<SessionData> {
  const session = await prisma.orderSession.create({
    data: {
      restaurantId,
      staffMemberId,
      status: 'ACTIVE',
    },
    include: {
      orders: {
        include: {
          items: {
            include: {
              menuItem: true,
            },
          },
        },
      },
    },
  });

  // Convert Prisma types to our interface types
  return {
    ...session,
    status: convertSessionStatus(session.status),
    orders: session.orders.map(order => ({
      ...order,
      totalAmount: Number(order.totalAmount),
      status: convertOrderStatus(order.status),
      items: order.items.map(item => ({
        ...item,
        price: Number(item.price),
        confidenceScore: Number(item.confidenceScore),
        modifications: parseModifications(item.modifications),
        menuItem: {
          ...item.menuItem,
          price: Number(item.menuItem.price),
        },
      })),
    })),
  };
}

/**
 * Update menu item availability
 */
export async function updateItemAvailability(
  itemId: string,
  inStock: boolean
): Promise<void> {
  await prisma.menuItem.update({
    where: { id: itemId },
    data: { inStock },
  });
}

/**
 * Get restaurant settings
 */
export async function getRestaurantSettings(restaurantId: string) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { settings: true },
  });

  return restaurant?.settings as any;
}

/**
 * Update restaurant settings
 */
export async function updateRestaurantSettings(
  restaurantId: string,
  settings: Record<string, any>
): Promise<void> {
  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: { settings },
  });
}

/**
 * Get order analytics for a restaurant
 */
export async function getOrderAnalytics(
  restaurantId: string,
  dateFrom?: Date,
  dateTo?: Date
) {
  const whereClause = {
    restaurantId,
    createdAt: {
      gte: dateFrom,
      lte: dateTo,
    },
  };

  const [totalOrders, completedOrders, orderItems] = await Promise.all([
    prisma.order.count({ where: whereClause }),
    prisma.order.count({
      where: { ...whereClause, status: 'COMPLETED' }
    }),
    prisma.orderItem.findMany({
      where: {
        order: whereClause,
      },
      include: {
        menuItem: true,
      },
    }),
  ]);

  const totalRevenue = orderItems.reduce((sum, item) => sum + Number(item.price), 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const averageConfidence = orderItems.length > 0
    ? orderItems.reduce((sum, item) => sum + Number(item.confidenceScore), 0) / orderItems.length
    : 0;

  // Calculate popular items
  const itemCounts = orderItems.reduce((acc, item) => {
    const key = item.menuItemId;
    if (!acc[key]) {
      acc[key] = {
        menuItemId: key,
        menuItemName: item.menuItem.name,
        orderCount: 0,
        revenue: 0,
        confidenceSum: 0,
      };
    }
    acc[key].orderCount += item.quantity;
    acc[key].revenue += Number(item.price);
    acc[key].confidenceSum += Number(item.confidenceScore);
    return acc;
  }, {} as Record<string, any>);

  const popularItems = Object.values(itemCounts)
    .map((item: any) => ({
      ...item,
      averageConfidence: item.orderCount > 0 ? item.confidenceSum / item.orderCount : 0,
    }))
    .sort((a: any, b: any) => b.orderCount - a.orderCount)
    .slice(0, 10);

  return {
    totalOrders,
    completedOrders,
    averageOrderValue,
    averageConfidence,
    popularItems,
    totalRevenue,
  };
}

/**
 * Clean up old audio logs (for maintenance)
 */
export async function cleanupOldAudioLogs(daysOld = 30): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  const result = await prisma.audioLog.deleteMany({
    where: {
      createdAt: {
        lt: cutoffDate,
      },
    },
  });

  return result.count;
}

export { prisma };