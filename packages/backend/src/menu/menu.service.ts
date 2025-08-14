import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { 
  CreateMenuRequest,
  CreateCategoryRequest,
  CreateMenuItemRequest,
  CreateModifierRequest,
  MenuWithCategories,
  CategoryWithItems,
  MenuItemWithModifiers
} from '../types/api.types';
import { convertPrismaMenuToAPI, decimalToNumber } from '../utils/type-conversion.utils';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  // Menu CRUD operations
  async createMenu(data: CreateMenuRequest): Promise<MenuWithCategories> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: data.restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${data.restaurantId} not found`);
    }

    const menu = await this.prisma.menu.create({
      data: {
        restaurantId: data.restaurantId,
        name: data.name,
        active: data.active ?? true,
      },
      include: {
        categories: {
          include: {
            items: {
              include: {
                modifiers: true,
              },
            },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    return convertPrismaMenuToAPI(menu) as MenuWithCategories;
  }

  async findMenusByRestaurant(restaurantId: string): Promise<MenuWithCategories[]> {
    const menus = await this.prisma.menu.findMany({
      where: { restaurantId },
      include: {
        categories: {
          include: {
            items: {
              include: {
                modifiers: true,
              },
            },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    return menus.map(m => convertPrismaMenuToAPI(m)) as MenuWithCategories[];
  }

  async findMenu(id: string): Promise<MenuWithCategories> {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
      include: {
        categories: {
          include: {
            items: {
              include: {
                modifiers: true,
              },
            },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }

    return convertPrismaMenuToAPI(menu) as MenuWithCategories;
  }

  async updateMenu(id: string, data: Partial<CreateMenuRequest>): Promise<MenuWithCategories> {
    const existingMenu = await this.prisma.menu.findUnique({
      where: { id },
    });

    if (!existingMenu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }

    const updatedMenu = await this.prisma.menu.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.active !== undefined && { active: data.active }),
      },
      include: {
        categories: {
          include: {
            items: {
              include: {
                modifiers: true,
              },
            },
          },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    return convertPrismaMenuToAPI(updatedMenu) as MenuWithCategories;
  }

  async deleteMenu(id: string): Promise<void> {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
    });

    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }

    await this.prisma.menu.delete({
      where: { id },
    });
  }

  // Category CRUD operations
  async createCategory(data: CreateCategoryRequest): Promise<CategoryWithItems> {
    const menu = await this.prisma.menu.findUnique({
      where: { id: data.menuId },
    });

    if (!menu) {
      throw new NotFoundException(`Menu with ID ${data.menuId} not found`);
    }

    const category = await this.prisma.category.create({
      data: {
        menuId: data.menuId,
        name: data.name,
        displayOrder: data.displayOrder ?? 0,
      },
      include: {
        items: {
          include: {
            modifiers: true,
          },
        },
      },
    });

    return {
      ...category,
      items: category.items?.map(item => ({
        ...item,
        price: decimalToNumber(item.price),
        modifiers: item.modifiers?.map(mod => ({
          ...mod,
          priceAdjustment: decimalToNumber(mod.priceAdjustment),
        })),
      })),
    } as CategoryWithItems;
  }

  async updateCategory(id: string, data: Partial<CreateCategoryRequest>): Promise<CategoryWithItems> {
    const existingCategory = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.displayOrder !== undefined && { displayOrder: data.displayOrder }),
      },
      include: {
        items: {
          include: {
            modifiers: true,
          },
        },
      },
    });

    return {
      ...updatedCategory,
      items: updatedCategory.items?.map(item => ({
        ...item,
        price: decimalToNumber(item.price),
        modifiers: item.modifiers?.map(mod => ({
          ...mod,
          priceAdjustment: decimalToNumber(mod.priceAdjustment),
        })),
      })),
    } as CategoryWithItems;
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    await this.prisma.category.delete({
      where: { id },
    });
  }

  // MenuItem CRUD operations
  async createMenuItem(data: CreateMenuItemRequest): Promise<MenuItemWithModifiers> {
    const category = await this.prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${data.categoryId} not found`);
    }

    if (data.price < 0) {
      throw new BadRequestException('Price cannot be negative');
    }

    const menuItem = await this.prisma.menuItem.create({
      data: {
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        price: data.price,
        aliases: data.aliases ?? [],
        inStock: data.inStock ?? true,
      },
      include: {
        modifiers: true,
      },
    });

    return {
      ...menuItem,
      price: decimalToNumber(menuItem.price),
      modifiers: menuItem.modifiers?.map(mod => ({
        ...mod,
        priceAdjustment: decimalToNumber(mod.priceAdjustment),
      })),
    } as MenuItemWithModifiers;
  }

  async updateMenuItem(id: string, data: Partial<CreateMenuItemRequest>): Promise<MenuItemWithModifiers> {
    const existingItem = await this.prisma.menuItem.findUnique({
      where: { id },
    });

    if (!existingItem) {
      throw new NotFoundException(`Menu item with ID ${id} not found`);
    }

    if (data.price !== undefined && data.price < 0) {
      throw new BadRequestException('Price cannot be negative');
    }

    const updatedItem = await this.prisma.menuItem.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.aliases && { aliases: data.aliases }),
        ...(data.inStock !== undefined && { inStock: data.inStock }),
      },
      include: {
        modifiers: true,
      },
    });

    return {
      ...updatedItem,
      price: decimalToNumber(updatedItem.price),
      modifiers: updatedItem.modifiers?.map(mod => ({
        ...mod,
        priceAdjustment: decimalToNumber(mod.priceAdjustment),
      })),
    } as MenuItemWithModifiers;
  }

  async toggleItemStock(id: string): Promise<MenuItemWithModifiers> {
    const existingItem = await this.prisma.menuItem.findUnique({
      where: { id },
    });

    if (!existingItem) {
      throw new NotFoundException(`Menu item with ID ${id} not found`);
    }

    const updatedItem = await this.prisma.menuItem.update({
      where: { id },
      data: {
        inStock: !existingItem.inStock,
      },
      include: {
        modifiers: true,
      },
    });

    return {
      ...updatedItem,
      price: decimalToNumber(updatedItem.price),
      modifiers: updatedItem.modifiers?.map(mod => ({
        ...mod,
        priceAdjustment: decimalToNumber(mod.priceAdjustment),
      })),
    } as MenuItemWithModifiers;
  }

  async deleteMenuItem(id: string): Promise<void> {
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id },
    });

    if (!menuItem) {
      throw new NotFoundException(`Menu item with ID ${id} not found`);
    }

    await this.prisma.menuItem.delete({
      where: { id },
    });
  }

  // Modifier CRUD operations
  async createModifier(data: CreateModifierRequest) {
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id: data.itemId },
    });

    if (!menuItem) {
      throw new NotFoundException(`Menu item with ID ${data.itemId} not found`);
    }

    const modifier = await this.prisma.modifier.create({
      data: {
        itemId: data.itemId,
        name: data.name,
        priceAdjustment: data.priceAdjustment ?? 0,
        type: data.type,
        required: data.required ?? false,
      },
    });

    return modifier;
  }

  async updateModifier(id: string, data: Partial<CreateModifierRequest>) {
    const existingModifier = await this.prisma.modifier.findUnique({
      where: { id },
    });

    if (!existingModifier) {
      throw new NotFoundException(`Modifier with ID ${id} not found`);
    }

    const updatedModifier = await this.prisma.modifier.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.priceAdjustment !== undefined && { priceAdjustment: data.priceAdjustment }),
        ...(data.type && { type: data.type }),
        ...(data.required !== undefined && { required: data.required }),
      },
    });

    return updatedModifier;
  }

  async deleteModifier(id: string): Promise<void> {
    const modifier = await this.prisma.modifier.findUnique({
      where: { id },
    });

    if (!modifier) {
      throw new NotFoundException(`Modifier with ID ${id} not found`);
    }

    await this.prisma.modifier.delete({
      where: { id },
    });
  }
}