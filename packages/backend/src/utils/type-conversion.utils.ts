import { Decimal } from '@prisma/client/runtime/library';

/**
 * Utility functions for converting between Prisma types and API types
 */

export function decimalToNumber(decimal: Decimal): number {
  return decimal.toNumber();
}

export function numberToDecimal(num: number): Decimal {
  return new Decimal(num);
}

export function convertPrismaMenuToAPI(prismaMenu: any): any {
  return {
    ...prismaMenu,
    categories: prismaMenu.categories?.map((category: any) => ({
      ...category,
      items: category.items?.map((item: any) => ({
        ...item,
        price: decimalToNumber(item.price),
        modifiers: item.modifiers?.map((modifier: any) => ({
          ...modifier,
          priceAdjustment: decimalToNumber(modifier.priceAdjustment),
        })),
      })),
    })),
  };
}

export function convertPrismaOrderToAPI(prismaOrder: any): any {
  return {
    ...prismaOrder,
    totalAmount: decimalToNumber(prismaOrder.totalAmount),
    items: prismaOrder.items?.map((item: any) => ({
      ...item,
      price: decimalToNumber(item.price),
      confidenceScore: decimalToNumber(item.confidenceScore),
      menuItem: item.menuItem ? {
        ...item.menuItem,
        price: decimalToNumber(item.menuItem.price),
        modifiers: item.menuItem.modifiers?.map((modifier: any) => ({
          ...modifier,
          priceAdjustment: decimalToNumber(modifier.priceAdjustment),
        })),
      } : undefined,
    })),
  };
}

export function convertPrismaRestaurantToAPI(prismaRestaurant: any): any {
  return {
    ...prismaRestaurant,
    menus: prismaRestaurant.menus?.map((menu: any) => convertPrismaMenuToAPI(menu)),
  };
}