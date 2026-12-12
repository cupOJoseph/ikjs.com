// Each archetype has 13 concrete orders. Keep the first order's ID stable for old shared links.
const coffeeFlavors = [
  ['', 'The unembellished classic.'],
  ['Vanilla Flavor Shot', 'A quiet vanilla note without a sweet swirl.'],
  ['Hazelnut Flavor Shot', 'Nutty, low-key, and easy to come back to.'],
  ['Toasted Almond Flavor Shot', 'A toasted finish for someone with a point of view.'],
  ['Blueberry Flavor Shot', 'An unexpectedly bright twist.'],
  ['Coconut Flavor Shot', 'A little vacation in the usual routine.'],
  ['Raspberry Flavor Shot', 'A tart little plot twist.'],
  ['Caramel Swirl', 'Sweet comfort with a golden edge.'],
  ['French Vanilla Swirl', 'Soft, sweet, and confidently familiar.'],
  ['Hazelnut Swirl', 'A richer take on a nutty favorite.'],
  ['Mocha Swirl', 'Chocolate drama, in a good way.'],
  ['4 pumps of Peppermint Mocha Swirl', 'A full-strength holiday mood. Seasonal availability.'],
  ['Oatmilk and Vanilla Flavor Shot', 'Creamy, mellow, and just a little different.']
];

const coffeeOrders = (base, plain) => coffeeFlavors.map(([flavor, detail], index) => ({
  name: index === 0 ? plain : `${base} with ${flavor}`,
  detail
}));

const milkTeaOrders = base => [
  [base, 'The original, with nothing to prove.'],
  [`${base} with Oatmilk`, 'A creamy change of pace.'],
  [`${base} with Almondmilk`, 'A lighter, nutty detour.'],
  [`${base} with Protein Milk`, 'A little extra fuel for the day.'],
  [`${base} with Vanilla Flavor Shot`, 'Subtle vanilla, no extra swirl.'],
  [`${base} with Blueberry Flavor Shot`, 'A berry note that takes the scenic route.'],
  [`${base} with Raspberry Flavor Shot`, 'Bright and slightly unexpected.'],
  [`${base} with Coconut Flavor Shot`, 'A soft tropical turn.'],
  [`${base} with Toasted Almond Flavor Shot`, 'Nutty and quietly distinctive.'],
  [`${base} with Caramel Swirl`, 'Sweet, smooth, and unhurried.'],
  [`${base} with French Vanilla Swirl`, 'A little extra softness in the mix.'],
  [`${base} with Oatmilk and Vanilla Flavor Shot`, 'A gentle twist on a familiar favorite.'],
  [`${base} with Almondmilk and Raspberry Flavor Shot`, 'A surprising combination with a bright finish.']
].map(([name, detail]) => ({ name, detail }));

const withMenuDrinks = (orders, replacements) => orders.map((order, index) =>
  replacements[index] ? { name: replacements[index][0], detail: replacements[index][1] } : order);

const refresherCombos = [
  ['Strawberry Dragonfruit', 'Green Tea'], ['Strawberry Dragonfruit', 'Lemonade'],
  ['Strawberry Dragonfruit', 'Sparkling Water'], ['Mango Pineapple', 'Green Tea'],
  ['Mango Pineapple', 'Lemonade'], ['Mango Pineapple', 'Sparkling Water'],
  ['Berry Clementine', 'Green Tea'], ['Berry Clementine', 'Black Tea'],
  ['Berry Clementine', 'Lemonade'], ['Berry Clementine', 'Oatmilk'],
  ['Berry Sangria', 'Green Tea'], ['Berry Sangria', 'Sparkling Water'],
  ['Black Cherry', 'Lemonade']
];

export const ordersByArchetype = {
  'hot-coffee': withMenuDrinks(coffeeOrders('Hot Original Blend Coffee', 'Hot Original Blend Coffee, black'), {
    3: ['Hot Americano', 'Direct, grounded espresso with no extra fuss.'],
    6: ['Hot Cappuccino', 'The classic, with a generous cap of foam.'],
    9: ['Hot Latte with Hazelnut Swirl', 'A softer coffee ritual with a sweet, nutty finish.']
  }),
  'iced-coffee': withMenuDrinks(coffeeOrders('Original Blend Iced Coffee', 'Original Blend Iced Coffee, black'), {
    3: ['Iced Americano', 'Espresso, water, ice, and a clear sense of direction.'],
    6: ['Iced Macchiato', 'Cool milk and a bold espresso layer.'],
    9: ['Iced Cappuccino with Mocha Swirl', 'Cold, foamy, and richer than it first appears.']
  }),
  'cold-brew': withMenuDrinks(coffeeOrders('Cold Brew', 'Cold Brew, black'), {
    3: ['Cold Brew with Sweet Cold Foam', 'Patiently brewed coffee with a soft landing.'],
    6: ['Vanilla Creme Cold Brew', 'A smooth coffee moment with a creamy finish.'],
    9: ['Cold Brew with Oatmilk and Hazelnut Swirl', 'Deep coffee meets an easy, nutty sweetness.']
  }),
  'iced-latte': withMenuDrinks(coffeeOrders('Iced Latte', 'Iced Latte'), {
    3: ['Hot Latte with Toasted Almond Flavor Shot', 'Cozy espresso with a toasty little twist.'],
    6: ['Iced Macchiato with Raspberry Flavor Shot', 'A layered drink with a playful berry edge.'],
    9: ['Iced Cappuccino with Hazelnut Swirl', 'Cool, frothy, and sweetly grounded.']
  }),
  matcha: withMenuDrinks(milkTeaOrders('Iced Matcha Latte'), {
    3: ['Hot Matcha Latte with Almondmilk', 'A warm and quietly curious ritual.'],
    6: ['Matcha Limeade', 'Green tea takes a sharp, citrusy turn. Seasonal availability.'],
    9: ['Sugar Cookie Matcha', 'A holiday cookie mood in matcha form. Seasonal availability.']
  }),
  chai: withMenuDrinks(milkTeaOrders('Iced Chai Latte'), {
    3: ['Hot Chai Latte with Almondmilk', 'A warm story with a nutty finish.'],
    6: ['Hot Chocolate with Raspberry Flavor Shot', 'Cozy chocolate with a berry twist.'],
    9: ['Hot Chai Latte with Caramel Swirl', 'Spice and sweetness with main-story energy.']
  }),
  refresher: refresherCombos.map(([flavor, base]) => ({
    name: `${flavor} Refresher with ${base}`,
    detail: `${base === 'Sparkling Water' ? 'Bright fruit with a little fizz.' :
      base === 'Lemonade' ? 'Sweet, tart, and ready to go somewhere.' :
      base === 'Oatmilk' ? 'Fruit-forward with a creamy finish.' : 'Fruit-forward with a breezy tea finish.'} Seasonal flavors may vary.`
  })),
  dunkalatte: withMenuDrinks(coffeeOrders('Iced Dunkalatte', 'Iced Dunkalatte'), {
    3: ['Coffee Chiller with Toasted Almond Flavor Shot', 'Frozen coffee with a nutty left turn.'],
    6: ['Frozen Chocolate with Raspberry Flavor Shot', 'A chocolate dessert with a small surprise.'],
    9: ['Peppermint Mocha Signature Latte', 'A festive espresso moment. Seasonal availability.'],
    12: ['Peppermint Mocha Coffee Chiller', 'A frozen holiday plot twist. Seasonal availability.']
  })
};
