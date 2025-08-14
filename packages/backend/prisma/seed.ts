import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.audioLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.orderSession.deleteMany();
  await prisma.modifier.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.restaurant.deleteMany();

  // Create McDonald's-style restaurant
  const mcdonalds = await prisma.restaurant.create({
    data: {
      name: "McDonald's Demo",
      settings: {
        wakeWord: 'Talk-Order',
        confidenceThreshold: 0.85,
        autoConfirmHighConfidence: true,
        enableAudioLogging: true,
      },
    },
  });

  const mcMenu = await prisma.menu.create({
    data: {
      restaurantId: mcdonalds.id,
      name: 'All Day Menu',
      active: true,
    },
  });

  // McDonald's Categories
  const mcBurgers = await prisma.category.create({
    data: { menuId: mcMenu.id, name: 'Burgers & Sandwiches', displayOrder: 1 },
  });

  const mcChicken = await prisma.category.create({
    data: { menuId: mcMenu.id, name: 'Chicken & Fish', displayOrder: 2 },
  });

  const mcSides = await prisma.category.create({
    data: { menuId: mcMenu.id, name: 'Sides', displayOrder: 3 },
  });

  const mcBeverages = await prisma.category.create({
    data: { menuId: mcMenu.id, name: 'Beverages', displayOrder: 4 },
  });

  const mcDesserts = await prisma.category.create({
    data: { menuId: mcMenu.id, name: 'Desserts', displayOrder: 5 },
  });

  // McDonald's Menu Items
  const bigMac = await prisma.menuItem.create({
    data: {
      categoryId: mcBurgers.id,
      name: 'Big Mac',
      description: 'Two all-beef patties, special sauce, lettuce, cheese, pickles, onions on a sesame seed bun',
      price: 5.99,
      aliases: ['big mac', 'bigmac', 'big mack', 'signature burger'],
    },
  });

  const quarterPounder = await prisma.menuItem.create({
    data: {
      categoryId: mcBurgers.id,
      name: 'Quarter Pounder with Cheese',
      description: 'Quarter pound of 100% fresh beef with cheese',
      price: 6.49,
      aliases: ['quarter pounder', 'qpc', 'quarter pounder with cheese', 'quarter pound'],
    },
  });

  const mcChickenSandwich = await prisma.menuItem.create({
    data: {
      categoryId: mcChicken.id,
      name: 'McChicken',
      description: 'Crispy chicken sandwich with lettuce and mayo',
      price: 3.99,
      aliases: ['mcchicken', 'mc chicken', 'chicken sandwich', 'crispy chicken'],
    },
  });

  const mcNuggets = await prisma.menuItem.create({
    data: {
      categoryId: mcChicken.id,
      name: 'Chicken McNuggets',
      description: 'Tender white meat chicken nuggets',
      price: 4.99,
      aliases: ['nuggets', 'chicken nuggets', 'mcnuggets', 'mc nuggets', 'chicken mcnuggets'],
    },
  });

  const fries = await prisma.menuItem.create({
    data: {
      categoryId: mcSides.id,
      name: 'French Fries',
      description: 'Golden crispy fries',
      price: 2.49,
      aliases: ['fries', 'french fries', 'small fries', 'medium fries', 'large fries'],
    },
  });

  const coke = await prisma.menuItem.create({
    data: {
      categoryId: mcBeverages.id,
      name: 'Coca-Cola',
      description: 'Classic Coca-Cola',
      price: 1.99,
      aliases: ['coke', 'coca cola', 'cola', 'soft drink', 'soda'],
    },
  });

  const mcFlurry = await prisma.menuItem.create({
    data: {
      categoryId: mcDesserts.id,
      name: 'Oreo McFlurry',
      description: 'Vanilla soft serve with Oreo cookie pieces',
      price: 3.49,
      aliases: ['mcflurry', 'oreo mcflurry', 'ice cream', 'oreo ice cream'],
    },
  });

  // Create Starbucks-style restaurant
  const starbucks = await prisma.restaurant.create({
    data: {
      name: 'Starbucks Demo',
      settings: {
        wakeWord: 'Talk-Order',
        confidenceThreshold: 0.9,
        autoConfirmHighConfidence: true,
        enableAudioLogging: true,
      },
    },
  });

  const sbMenu = await prisma.menu.create({
    data: {
      restaurantId: starbucks.id,
      name: 'Starbucks Menu',
      active: true,
    },
  });

  // Starbucks Categories
  const sbHotCoffee = await prisma.category.create({
    data: { menuId: sbMenu.id, name: 'Hot Coffees', displayOrder: 1 },
  });

  const sbColdCoffee = await prisma.category.create({
    data: { menuId: sbMenu.id, name: 'Cold Coffees', displayOrder: 2 },
  });

  const sbTea = await prisma.category.create({
    data: { menuId: sbMenu.id, name: 'Teas', displayOrder: 3 },
  });

  const sbFood = await prisma.category.create({
    data: { menuId: sbMenu.id, name: 'Food', displayOrder: 4 },
  });

  // Starbucks Menu Items
  const latte = await prisma.menuItem.create({
    data: {
      categoryId: sbHotCoffee.id,
      name: 'Caffè Latte',
      description: 'Rich espresso with steamed milk',
      price: 4.95,
      aliases: ['latte', 'caffe latte', 'cafe latte', 'milk coffee'],
    },
  });

  const cappuccino = await prisma.menuItem.create({
    data: {
      categoryId: sbHotCoffee.id,
      name: 'Cappuccino',
      description: 'Espresso with steamed milk and foam',
      price: 4.65,
      aliases: ['cappuccino', 'cap', 'cappucino'],
    },
  });

  const americano = await prisma.menuItem.create({
    data: {
      categoryId: sbHotCoffee.id,
      name: 'Caffè Americano',
      description: 'Espresso shots with hot water',
      price: 3.65,
      aliases: ['americano', 'caffe americano', 'cafe americano', 'black coffee'],
    },
  });

  const icedCoffee = await prisma.menuItem.create({
    data: {
      categoryId: sbColdCoffee.id,
      name: 'Iced Coffee',
      description: 'Freshly brewed coffee served over ice',
      price: 2.95,
      aliases: ['iced coffee', 'ice coffee', 'cold coffee', 'cold brew'],
    },
  });

  const frappuccino = await prisma.menuItem.create({
    data: {
      categoryId: sbColdCoffee.id,
      name: 'Caramel Frappuccino',
      description: 'Blended coffee with caramel syrup and whipped cream',
      price: 5.45,
      aliases: ['frappuccino', 'caramel frappuccino', 'frapp', 'caramel frapp', 'blended coffee'],
    },
  });

  const greenTea = await prisma.menuItem.create({
    data: {
      categoryId: sbTea.id,
      name: 'Green Tea Latte',
      description: 'Matcha green tea with steamed milk',
      price: 4.95,
      aliases: ['green tea latte', 'matcha latte', 'green tea', 'matcha'],
    },
  });

  const sandwich = await prisma.menuItem.create({
    data: {
      categoryId: sbFood.id,
      name: 'Turkey Bacon & Egg White Sandwich',
      description: 'Egg whites with turkey bacon on an English muffin',
      price: 4.95,
      aliases: ['sandwich', 'breakfast sandwich', 'turkey sandwich', 'egg sandwich'],
    },
  });

  // Add comprehensive modifiers for McDonald's items
  await prisma.modifier.createMany({
    data: [
      // Big Mac modifiers
      { itemId: bigMac.id, name: 'No Pickles', priceAdjustment: 0, type: 'REMOVAL' },
      { itemId: bigMac.id, name: 'No Onions', priceAdjustment: 0, type: 'REMOVAL' },
      { itemId: bigMac.id, name: 'Extra Sauce', priceAdjustment: 0.50, type: 'ADDITION' },
      { itemId: bigMac.id, name: 'No Middle Bun', priceAdjustment: 0, type: 'REMOVAL' },

      // Quarter Pounder modifiers
      { itemId: quarterPounder.id, name: 'No Cheese', priceAdjustment: -0.50, type: 'REMOVAL' },
      { itemId: quarterPounder.id, name: 'Extra Cheese', priceAdjustment: 0.50, type: 'ADDITION' },
      { itemId: quarterPounder.id, name: 'Well Done', priceAdjustment: 0, type: 'COOKING_STYLE' },
      { itemId: quarterPounder.id, name: 'No Ketchup', priceAdjustment: 0, type: 'REMOVAL' },

      // McNuggets modifiers
      { itemId: mcNuggets.id, name: '4 Piece', priceAdjustment: -1.50, type: 'SUBSTITUTION' },
      { itemId: mcNuggets.id, name: '6 Piece', priceAdjustment: -1.00, type: 'SUBSTITUTION' },
      { itemId: mcNuggets.id, name: '10 Piece', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: mcNuggets.id, name: '20 Piece', priceAdjustment: 4.00, type: 'SUBSTITUTION' },

      // Fries modifiers
      { itemId: fries.id, name: 'Small', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: fries.id, name: 'Medium', priceAdjustment: 0.50, type: 'SUBSTITUTION' },
      { itemId: fries.id, name: 'Large', priceAdjustment: 1.00, type: 'SUBSTITUTION' },
      { itemId: fries.id, name: 'No Salt', priceAdjustment: 0, type: 'COOKING_STYLE' },

      // Drink modifiers
      { itemId: coke.id, name: 'Small', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: coke.id, name: 'Medium', priceAdjustment: 0.30, type: 'SUBSTITUTION' },
      { itemId: coke.id, name: 'Large', priceAdjustment: 0.60, type: 'SUBSTITUTION' },
      { itemId: coke.id, name: 'No Ice', priceAdjustment: 0, type: 'COOKING_STYLE' },
    ],
  });

  // Add comprehensive modifiers for Starbucks items
  await prisma.modifier.createMany({
    data: [
      // Latte modifiers
      { itemId: latte.id, name: 'Tall (12oz)', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Grande (16oz)', priceAdjustment: 0.60, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Venti (20oz)', priceAdjustment: 0.80, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Oat Milk', priceAdjustment: 0.65, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Almond Milk', priceAdjustment: 0.65, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Soy Milk', priceAdjustment: 0.65, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Coconut Milk', priceAdjustment: 0.65, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Extra Shot', priceAdjustment: 0.75, type: 'ADDITION' },
      { itemId: latte.id, name: 'Decaf', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Half Caff', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: latte.id, name: 'Extra Hot', priceAdjustment: 0, type: 'COOKING_STYLE' },
      { itemId: latte.id, name: 'Extra Foam', priceAdjustment: 0, type: 'COOKING_STYLE' },
      { itemId: latte.id, name: 'No Foam', priceAdjustment: 0, type: 'COOKING_STYLE' },

      // Cappuccino modifiers
      { itemId: cappuccino.id, name: 'Tall (12oz)', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: cappuccino.id, name: 'Grande (16oz)', priceAdjustment: 0.60, type: 'SUBSTITUTION' },
      { itemId: cappuccino.id, name: 'Venti (20oz)', priceAdjustment: 0.80, type: 'SUBSTITUTION' },
      { itemId: cappuccino.id, name: 'Oat Milk', priceAdjustment: 0.65, type: 'SUBSTITUTION' },
      { itemId: cappuccino.id, name: 'Extra Dry', priceAdjustment: 0, type: 'COOKING_STYLE' },
      { itemId: cappuccino.id, name: 'Wet', priceAdjustment: 0, type: 'COOKING_STYLE' },

      // Frappuccino modifiers
      { itemId: frappuccino.id, name: 'Tall (12oz)', priceAdjustment: 0, type: 'SUBSTITUTION' },
      { itemId: frappuccino.id, name: 'Grande (16oz)', priceAdjustment: 0.60, type: 'SUBSTITUTION' },
      { itemId: frappuccino.id, name: 'Venti (24oz)', priceAdjustment: 0.80, type: 'SUBSTITUTION' },
      { itemId: frappuccino.id, name: 'No Whip', priceAdjustment: 0, type: 'REMOVAL' },
      { itemId: frappuccino.id, name: 'Extra Whip', priceAdjustment: 0.50, type: 'ADDITION' },
      { itemId: frappuccino.id, name: 'Light Frappuccino', priceAdjustment: 0, type: 'SUBSTITUTION' },
    ],
  });

  // Create sample order sessions and orders for testing
  const session1 = await prisma.orderSession.create({
    data: {
      restaurantId: mcdonalds.id,
      status: 'ACTIVE',
    },
  });

  const session2 = await prisma.orderSession.create({
    data: {
      restaurantId: starbucks.id,
      status: 'COMPLETED',
    },
  });

  // Create sample orders
  const order1 = await prisma.order.create({
    data: {
      restaurantId: mcdonalds.id,
      sessionId: session1.id,
      status: 'IN_PROGRESS',
      totalAmount: 12.47,
      transcript: 'I would like a Big Mac with no pickles and a large fries please',
    },
  });

  const order2 = await prisma.order.create({
    data: {
      restaurantId: starbucks.id,
      sessionId: session2.id,
      status: 'COMPLETED',
      totalAmount: 6.20,
      transcript: 'Can I get a grande latte with oat milk',
      completedAt: new Date(),
    },
  });

  // Create sample order items
  await prisma.orderItem.create({
    data: {
      orderId: order1.id,
      menuItemId: bigMac.id,
      quantity: 1,
      modifications: JSON.stringify([
        { modifierId: 'no-pickles', type: 'REMOVAL', value: 'No Pickles', priceAdjustment: 0 }
      ]),
      confidenceScore: 0.95,
      originalTranscript: 'Big Mac with no pickles',
      price: 5.99,
    },
  });

  await prisma.orderItem.create({
    data: {
      orderId: order1.id,
      menuItemId: fries.id,
      quantity: 1,
      modifications: JSON.stringify([
        { modifierId: 'large', type: 'SUBSTITUTION', value: 'Large', priceAdjustment: 1.00 }
      ]),
      confidenceScore: 0.98,
      originalTranscript: 'large fries',
      price: 3.49,
    },
  });

  await prisma.orderItem.create({
    data: {
      orderId: order2.id,
      menuItemId: latte.id,
      quantity: 1,
      modifications: JSON.stringify([
        { modifierId: 'grande', type: 'SUBSTITUTION', value: 'Grande (16oz)', priceAdjustment: 0.60 },
        { modifierId: 'oat-milk', type: 'SUBSTITUTION', value: 'Oat Milk', priceAdjustment: 0.65 }
      ]),
      confidenceScore: 0.92,
      originalTranscript: 'grande latte with oat milk',
      price: 6.20,
    },
  });

  // Create sample audio logs
  await prisma.audioLog.create({
    data: {
      orderId: order1.id,
      audioUrl: 'https://storage.googleapis.com/talk-order-audio/sample1.wav',
      transcript: 'I would like a Big Mac with no pickles and a large fries please',
      duration: 4500, // 4.5 seconds
      confidenceScores: JSON.stringify({
        'big-mac': 0.95,
        'no-pickles': 0.88,
        'large-fries': 0.98
      }),
    },
  });

  await prisma.audioLog.create({
    data: {
      orderId: order2.id,
      audioUrl: 'https://storage.googleapis.com/talk-order-audio/sample2.wav',
      transcript: 'Can I get a grande latte with oat milk',
      duration: 3200, // 3.2 seconds
      confidenceScores: JSON.stringify({
        'grande-latte': 0.92,
        'oat-milk': 0.89
      }),
    },
  });

  const totalItems = await prisma.menuItem.count();
  const totalModifiers = await prisma.modifier.count();
  
  console.log('Database seeded successfully!');
  console.log(`Created ${await prisma.restaurant.count()} restaurants:`);
  console.log(`- ${mcdonalds.name} (ID: ${mcdonalds.id})`);
  console.log(`- ${starbucks.name} (ID: ${starbucks.id})`);
  console.log(`Total menu items: ${totalItems}`);
  console.log(`Total modifiers: ${totalModifiers}`);
  console.log(`Sample orders created: ${await prisma.order.count()}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });