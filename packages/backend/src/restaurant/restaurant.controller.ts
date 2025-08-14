import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { 
  CreateRestaurantRequest, 
  UpdateRestaurantRequest,
  ApiResponse,
  RestaurantWithMenus 
} from '../types/api.types';

@Controller('restaurants')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Post()
  async create(@Body() createRestaurantDto: CreateRestaurantRequest): Promise<ApiResponse<RestaurantWithMenus>> {
    try {
      const restaurant = await this.restaurantService.create(createRestaurantDto);
      return {
        success: true,
        data: restaurant,
        message: 'Restaurant created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get()
  async findAll(): Promise<ApiResponse<RestaurantWithMenus[]>> {
    try {
      const restaurants = await this.restaurantService.findAll();
      return {
        success: true,
        data: restaurants,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ApiResponse<RestaurantWithMenus>> {
    try {
      const restaurant = await this.restaurantService.findOne(id);
      return {
        success: true,
        data: restaurant,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch(':id')
  async update(
    @Param('id') id: string, 
    @Body() updateRestaurantDto: UpdateRestaurantRequest
  ): Promise<ApiResponse<RestaurantWithMenus>> {
    try {
      const restaurant = await this.restaurantService.update(id, updateRestaurantDto);
      return {
        success: true,
        data: restaurant,
        message: 'Restaurant updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.restaurantService.remove(id);
  }
}