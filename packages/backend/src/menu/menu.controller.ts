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
import { MenuService } from './menu.service';
import { 
  CreateMenuRequest,
  CreateCategoryRequest,
  CreateMenuItemRequest,
  CreateModifierRequest,
  ApiResponse,
  MenuWithCategories,
  CategoryWithItems,
  MenuItemWithModifiers
} from '../types/api.types';

@Controller('menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  // Menu endpoints
  @Post()
  async createMenu(@Body() createMenuDto: CreateMenuRequest): Promise<ApiResponse<MenuWithCategories>> {
    try {
      const menu = await this.menuService.createMenu(createMenuDto);
      return {
        success: true,
        data: menu,
        message: 'Menu created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('restaurant/:restaurantId')
  async findMenusByRestaurant(@Param('restaurantId') restaurantId: string): Promise<ApiResponse<MenuWithCategories[]>> {
    try {
      const menus = await this.menuService.findMenusByRestaurant(restaurantId);
      return {
        success: true,
        data: menus,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get(':id')
  async findMenu(@Param('id') id: string): Promise<ApiResponse<MenuWithCategories>> {
    try {
      const menu = await this.menuService.findMenu(id);
      return {
        success: true,
        data: menu,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch(':id')
  async updateMenu(
    @Param('id') id: string, 
    @Body() updateMenuDto: Partial<CreateMenuRequest>
  ): Promise<ApiResponse<MenuWithCategories>> {
    try {
      const menu = await this.menuService.updateMenu(id, updateMenuDto);
      return {
        success: true,
        data: menu,
        message: 'Menu updated successfully',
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
  async deleteMenu(@Param('id') id: string): Promise<void> {
    await this.menuService.deleteMenu(id);
  }

  // Category endpoints
  @Post('categories')
  async createCategory(@Body() createCategoryDto: CreateCategoryRequest): Promise<ApiResponse<CategoryWithItems>> {
    try {
      const category = await this.menuService.createCategory(createCategoryDto);
      return {
        success: true,
        data: category,
        message: 'Category created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch('categories/:id')
  async updateCategory(
    @Param('id') id: string, 
    @Body() updateCategoryDto: Partial<CreateCategoryRequest>
  ): Promise<ApiResponse<CategoryWithItems>> {
    try {
      const category = await this.menuService.updateCategory(id, updateCategoryDto);
      return {
        success: true,
        data: category,
        message: 'Category updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCategory(@Param('id') id: string): Promise<void> {
    await this.menuService.deleteCategory(id);
  }

  // MenuItem endpoints
  @Post('items')
  async createMenuItem(@Body() createMenuItemDto: CreateMenuItemRequest): Promise<ApiResponse<MenuItemWithModifiers>> {
    try {
      const menuItem = await this.menuService.createMenuItem(createMenuItemDto);
      return {
        success: true,
        data: menuItem,
        message: 'Menu item created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch('items/:id')
  async updateMenuItem(
    @Param('id') id: string, 
    @Body() updateMenuItemDto: Partial<CreateMenuItemRequest>
  ): Promise<ApiResponse<MenuItemWithModifiers>> {
    try {
      const menuItem = await this.menuService.updateMenuItem(id, updateMenuItemDto);
      return {
        success: true,
        data: menuItem,
        message: 'Menu item updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch('items/:id/toggle-stock')
  async toggleItemStock(@Param('id') id: string): Promise<ApiResponse<MenuItemWithModifiers>> {
    try {
      const menuItem = await this.menuService.toggleItemStock(id);
      return {
        success: true,
        data: menuItem,
        message: `Item ${menuItem.inStock ? 'marked as in stock' : 'marked as out of stock'}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Delete('items/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMenuItem(@Param('id') id: string): Promise<void> {
    await this.menuService.deleteMenuItem(id);
  }

  // Modifier endpoints
  @Post('modifiers')
  async createModifier(@Body() createModifierDto: CreateModifierRequest): Promise<ApiResponse<any>> {
    try {
      const modifier = await this.menuService.createModifier(createModifierDto);
      return {
        success: true,
        data: modifier,
        message: 'Modifier created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Patch('modifiers/:id')
  async updateModifier(
    @Param('id') id: string, 
    @Body() updateModifierDto: Partial<CreateModifierRequest>
  ): Promise<ApiResponse<any>> {
    try {
      const modifier = await this.menuService.updateModifier(id, updateModifierDto);
      return {
        success: true,
        data: modifier,
        message: 'Modifier updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Delete('modifiers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteModifier(@Param('id') id: string): Promise<void> {
    await this.menuService.deleteModifier(id);
  }
}