import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete,
  Query,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderStatus } from '@prisma/client';
import { 
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderFilterRequest,
  ApiResponse,
  OrderWithItems,
  PaginatedResponse
} from '../types/api.types';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderRequest): Promise<ApiResponse<OrderWithItems>> {
    try {
      const order = await this.orderService.create(createOrderDto);
      return {
        success: true,
        data: order,
        message: 'Order created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get()
  async findAll(@Query() filter: OrderFilterRequest): Promise<ApiResponse<PaginatedResponse<OrderWithItems>>> {
    try {
      const orders = await this.orderService.findAll(filter);
      return {
        success: true,
        data: orders,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('queue/:restaurantId')
  async getOrderQueue(@Param('restaurantId') restaurantId: string): Promise<ApiResponse<OrderWithItems[]>> {
    try {
      const orders = await this.orderService.getOrderQueue(restaurantId);
      return {
        success: true,
        data: orders,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ApiResponse<OrderWithItems>> {
    try {
      const order = await this.orderService.findOne(id);
      return {
        success: true,
        data: order,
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
    @Body() updateOrderDto: UpdateOrderRequest
  ): Promise<ApiResponse<OrderWithItems>> {
    try {
      const order = await this.orderService.update(id, updateOrderDto);
      return {
        success: true,
        data: order,
        message: 'Order updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string, 
    @Body() body: { status: OrderStatus }
  ): Promise<ApiResponse<OrderWithItems>> {
    try {
      const order = await this.orderService.updateStatus(id, body.status);
      return {
        success: true,
        data: order,
        message: 'Order status updated successfully',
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
    await this.orderService.remove(id);
  }
}