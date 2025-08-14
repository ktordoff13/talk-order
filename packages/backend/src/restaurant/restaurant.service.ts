import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { 
  CreateRestaurantRequest, 
  UpdateRestaurantRequest,
  RestaurantWithMenus,
  ExtendedRestaurantSettings 
} from '../types/api.types';
import { convertPrismaRestaurantToAPI } from '../utils/type-conversion.utils';

@Injectable()
export class RestaurantService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateRestaurantRequest): Promise<RestaurantWithMenus> {
    const defaultSettings: ExtendedRestaurantSettings = {
      wakeWord: 'Talk-Order',
      confidenceThreshold: 0.8,
      autoConfirmHighConfidence: false,
      enableAudioLogging: true,
      maxOrderDuration: 300, // 5 minutes
      supportedLanguages: ['en-US'],
      customPrompts: {},
    };

    const restaurant = await this.prisma.restaurant.create({
      data: {
        name: data.name,
        settings: { ...defaultSettings, ...data.settings },
      },
      include: {
        menus: {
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
        },
      },
    });

    return convertPrismaRestaurantToAPI(restaurant) as RestaurantWithMenus;
  }

  async findAll(): Promise<RestaurantWithMenus[]> {
    const restaurants = await this.prisma.restaurant.findMany({
      include: {
        menus: {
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
        },
      },
    });

    return restaurants.map(r => convertPrismaRestaurantToAPI(r)) as RestaurantWithMenus[];
  }

  async findOne(id: string): Promise<RestaurantWithMenus> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        menus: {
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
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }

    return convertPrismaRestaurantToAPI(restaurant) as RestaurantWithMenus;
  }

  async update(id: string, data: UpdateRestaurantRequest): Promise<RestaurantWithMenus> {
    const existingRestaurant = await this.prisma.restaurant.findUnique({
      where: { id },
    });

    if (!existingRestaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }

    const updatedRestaurant = await this.prisma.restaurant.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.settings && { 
          settings: { 
            ...existingRestaurant.settings as object, 
            ...data.settings 
          } 
        }),
      },
      include: {
        menus: {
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
        },
      },
    });

    return convertPrismaRestaurantToAPI(updatedRestaurant) as RestaurantWithMenus;
  }

  async remove(id: string): Promise<void> {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }

    await this.prisma.restaurant.delete({
      where: { id },
    });
  }
}