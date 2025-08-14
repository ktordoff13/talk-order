"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const restaurant = await prisma.restaurant.create({
        data: {
            name: 'Demo Restaurant',
            settings: {
                wakeWord: 'Talk-Order',
                confidenceThreshold: 0.9,
                autoConfirmHighConfidence: true,
                enableAudioLogging: true,
            },
        },
    });
    const menu = await prisma.menu.create({
        data: {
            restaurantId: restaurant.id,
            name: 'Main Menu',
            active: true,
        },
    });
    const beveragesCategory = await prisma.category.create({
        data: {
            menuId: menu.id,
            name: 'Beverages',
            displayOrder: 1,
        },
    });
    const mainCoursesCategory = await prisma.category.create({
        data: {
            menuId: menu.id,
            name: 'Main Courses',
            displayOrder: 2,
        },
    });
    const dessertsCategory = await prisma.category.create({
        data: {
            menuId: menu.id,
            name: 'Desserts',
            displayOrder: 3,
        },
    });
    const coffee = await prisma.menuItem.create({
        data: {
            categoryId: beveragesCategory.id,
            name: 'Coffee',
            description: 'Freshly brewed coffee',
            price: 2.99,
            aliases: ['coffee', 'java', 'brew', 'cup of coffee'],
        },
    });
    const latte = await prisma.menuItem.create({
        data: {
            categoryId: beveragesCategory.id,
            name: 'Latte',
            description: 'Espresso with steamed milk',
            price: 4.99,
            aliases: ['latte', 'cafe latte', 'milk coffee'],
        },
    });
    const burger = await prisma.menuItem.create({
        data: {
            categoryId: mainCoursesCategory.id,
            name: 'Classic Burger',
            description: 'Beef patty with lettuce, tomato, and cheese',
            price: 12.99,
            aliases: ['burger', 'hamburger', 'cheeseburger', 'classic burger'],
        },
    });
    const pizza = await prisma.menuItem.create({
        data: {
            categoryId: mainCoursesCategory.id,
            name: 'Margherita Pizza',
            description: 'Fresh mozzarella, tomato sauce, and basil',
            price: 14.99,
            aliases: ['pizza', 'margherita', 'margherita pizza', 'cheese pizza'],
        },
    });
    const iceCream = await prisma.menuItem.create({
        data: {
            categoryId: dessertsCategory.id,
            name: 'Vanilla Ice Cream',
            description: 'Creamy vanilla ice cream',
            price: 4.99,
            aliases: ['ice cream', 'vanilla ice cream', 'vanilla', 'frozen dessert'],
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: coffee.id,
            name: 'Extra Shot',
            priceAdjustment: 1.00,
            type: 'ADDITION',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: coffee.id,
            name: 'Decaf',
            priceAdjustment: 0,
            type: 'SUBSTITUTION',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: latte.id,
            name: 'Oat Milk',
            priceAdjustment: 0.50,
            type: 'SUBSTITUTION',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: latte.id,
            name: 'Extra Hot',
            priceAdjustment: 0,
            type: 'COOKING_STYLE',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: burger.id,
            name: 'No Cheese',
            priceAdjustment: -1.00,
            type: 'REMOVAL',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: burger.id,
            name: 'Well Done',
            priceAdjustment: 0,
            type: 'COOKING_STYLE',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: pizza.id,
            name: 'Extra Cheese',
            priceAdjustment: 2.00,
            type: 'ADDITION',
        },
    });
    await prisma.modifier.create({
        data: {
            itemId: iceCream.id,
            name: 'Chocolate Sauce',
            priceAdjustment: 0.75,
            type: 'ADDITION',
        },
    });
    console.log('Database seeded successfully!');
    console.log(`Restaurant: ${restaurant.name} (ID: ${restaurant.id})`);
    console.log(`Menu: ${menu.name} with ${await prisma.menuItem.count()} items`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map