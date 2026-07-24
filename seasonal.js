// Seasonal produce by climate region + month.
// Regions: tropical, subtropical, temperate-south, temperate-north, cold.
// Assigned by latitude (northern hemisphere biased; southern hemisphere flips month).

const SEASONAL = {
  tropical: {
    // south florida, hawaii, caribbean, deep tropics
    all: ['Mango', 'Papaya', 'Avocado', 'Coconut', 'Star Fruit', 'Passion Fruit', 'Guava', 'Pineapple', 'Bananas', 'Lychee', 'Okra', 'Callaloo'],
    byMonth: {
      1: ['Grapefruit', 'Oranges', 'Tangerines', 'Strawberries', 'Tomatoes', 'Bell Peppers'],
      2: ['Grapefruit', 'Strawberries', 'Tomatoes', 'Snap Peas', 'Cabbage'],
      3: ['Strawberries', 'Blueberries', 'Tomatoes', 'Squash', 'Herbs'],
      4: ['Blueberries', 'Mango', 'Squash', 'Sweet Corn', 'Cucumbers'],
      5: ['Mango', 'Lychee', 'Sweet Corn', 'Watermelon', 'Sweet Potatoes'],
      6: ['Mango', 'Lychee', 'Longan', 'Avocado', 'Sweet Corn', 'Peppers'],
      7: ['Mango', 'Avocado', 'Longan', 'Passion Fruit', 'Okra'],
      8: ['Avocado', 'Passion Fruit', 'Star Fruit', 'Papaya', 'Okra'],
      9: ['Avocado', 'Star Fruit', 'Guava', 'Boniato', 'Malanga'],
      10:['Guava', 'Papaya', 'Boniato', 'Winter Squash', 'Sugar Cane'],
      11:['Grapefruit', 'Oranges', 'Guava', 'Sugar Cane', 'Squash'],
      12:['Grapefruit', 'Oranges', 'Tangerines', 'Tomatoes', 'Strawberries']
    }
  },
  subtropical: {
    // central FL, south TX, coastal CA, southern AZ
    all: ['Citrus', 'Avocado', 'Herbs', 'Kale', 'Lettuces'],
    byMonth: {
      1: ['Oranges', 'Grapefruit', 'Kale', 'Cabbage', 'Broccoli', 'Carrots'],
      2: ['Oranges', 'Strawberries', 'Kale', 'Broccoli', 'Radishes'],
      3: ['Strawberries', 'Artichokes', 'Asparagus', 'Peas', 'Lettuces'],
      4: ['Strawberries', 'Asparagus', 'Peas', 'Spring Onions', 'Herbs'],
      5: ['Strawberries', 'Cherries', 'Apricots', 'Zucchini', 'Fava Beans'],
      6: ['Peaches', 'Cherries', 'Blueberries', 'Tomatoes', 'Sweet Corn'],
      7: ['Peaches', 'Melons', 'Tomatoes', 'Peppers', 'Sweet Corn', 'Eggplant'],
      8: ['Melons', 'Tomatoes', 'Peppers', 'Figs', 'Eggplant', 'Okra'],
      9: ['Figs', 'Grapes', 'Tomatoes', 'Winter Squash', 'Pomegranate'],
      10:['Pomegranate', 'Persimmons', 'Winter Squash', 'Sweet Potatoes'],
      11:['Persimmons', 'Citrus', 'Winter Squash', 'Kale', 'Cauliflower'],
      12:['Oranges', 'Grapefruit', 'Persimmons', 'Kale', 'Cabbage']
    }
  },
  'temperate-south': {
    // mid-atlantic, southern US, mid CA, southern EU
    all: ['Eggs', 'Honey', 'Mushrooms', 'Herbs'],
    byMonth: {
      1: ['Kale', 'Cabbage', 'Sweet Potatoes', 'Winter Squash', 'Apples (stored)'],
      2: ['Kale', 'Carrots', 'Turnips', 'Cabbage', 'Onions'],
      3: ['Asparagus', 'Ramps', 'Radishes', 'Spring Onions', 'Spinach'],
      4: ['Asparagus', 'Peas', 'Ramps', 'Rhubarb', 'Lettuces', 'Strawberries'],
      5: ['Strawberries', 'Asparagus', 'Peas', 'Lettuces', 'Rhubarb', 'Spring Garlic'],
      6: ['Strawberries', 'Cherries', 'Blueberries', 'Zucchini', 'Green Beans', 'Cucumbers'],
      7: ['Blueberries', 'Peaches', 'Tomatoes', 'Sweet Corn', 'Peppers', 'Blackberries'],
      8: ['Peaches', 'Tomatoes', 'Sweet Corn', 'Peppers', 'Eggplant', 'Melons', 'Plums'],
      9: ['Apples', 'Pears', 'Tomatoes', 'Winter Squash', 'Grapes', 'Figs'],
      10:['Apples', 'Pears', 'Winter Squash', 'Pumpkins', 'Sweet Potatoes', 'Brussels Sprouts'],
      11:['Apples', 'Sweet Potatoes', 'Winter Squash', 'Cabbage', 'Kale', 'Cranberries'],
      12:['Kale', 'Cabbage', 'Winter Squash', 'Sweet Potatoes', 'Apples (stored)']
    }
  },
  'temperate-north': {
    // NY, New England, Midwest, northern EU, PNW
    all: ['Eggs', 'Honey', 'Maple Syrup', 'Mushrooms'],
    byMonth: {
      1: ['Stored Apples', 'Winter Squash', 'Root Vegetables', 'Kale', 'Cabbage'],
      2: ['Maple Syrup', 'Stored Apples', 'Onions', 'Potatoes', 'Cabbage'],
      3: ['Maple Syrup', 'Ramps', 'Spinach', 'Microgreens', 'Rhubarb'],
      4: ['Ramps', 'Asparagus', 'Rhubarb', 'Radishes', 'Lettuces', 'Fiddleheads'],
      5: ['Asparagus', 'Strawberries', 'Rhubarb', 'Peas', 'Lettuces', 'Spring Onions'],
      6: ['Strawberries', 'Peas', 'Cherries', 'Garlic Scapes', 'Zucchini', 'Kale'],
      7: ['Blueberries', 'Raspberries', 'Tomatoes', 'Sweet Corn', 'Cucumbers', 'Peaches'],
      8: ['Tomatoes', 'Sweet Corn', 'Peppers', 'Peaches', 'Plums', 'Melons', 'Eggplant'],
      9: ['Apples', 'Pears', 'Tomatoes', 'Winter Squash', 'Concord Grapes', 'Cauliflower'],
      10:['Apples', 'Pumpkins', 'Winter Squash', 'Brussels Sprouts', 'Cranberries', 'Cider'],
      11:['Apples', 'Winter Squash', 'Root Vegetables', 'Cranberries', 'Kale', 'Leeks'],
      12:['Stored Apples', 'Winter Squash', 'Root Vegetables', 'Cabbage', 'Kale']
    }
  },
  cold: {
    // northern canada, scandinavia, alaska
    all: ['Eggs', 'Honey', 'Wild Game', 'Foraged Mushrooms'],
    byMonth: {
      1: ['Root Cellar Vegetables', 'Stored Cabbage', 'Preserved Berries'],
      2: ['Root Vegetables', 'Sprouts', 'Stored Onions'],
      3: ['Maple Syrup', 'Sprouts', 'Microgreens'],
      4: ['Ramps', 'Fiddleheads', 'Rhubarb', 'Spinach'],
      5: ['Rhubarb', 'Asparagus', 'Nettles', 'Lettuces'],
      6: ['Strawberries', 'Peas', 'Radishes', 'Lettuces', 'Kale'],
      7: ['Wild Blueberries', 'Raspberries', 'Peas', 'Zucchini', 'Herbs'],
      8: ['Wild Berries', 'Tomatoes', 'Zucchini', 'Cucumbers', 'Sweet Corn'],
      9: ['Apples', 'Winter Squash', 'Cabbage', 'Root Vegetables', 'Lingonberries'],
      10:['Apples', 'Winter Squash', 'Root Vegetables', 'Cabbage', 'Cranberries'],
      11:['Root Vegetables', 'Cabbage', 'Stored Apples', 'Preserved Berries'],
      12:['Root Cellar Vegetables', 'Preserved Berries', 'Stored Cabbage']
    }
  }
};

function climateFor(lat){
  const a = Math.abs(lat);
  if (a < 23.5) return 'tropical';
  if (a < 30) return 'subtropical';
  if (a < 38) return 'temperate-south';
  if (a < 50) return 'temperate-north';
  return 'cold';
}

function climateBlurb(zone){
  return ({
    tropical:'Year-round growing. Tropical fruits carry the calendar; leafy greens and tomatoes come in during the cooler months.',
    subtropical:'Long, mild seasons. Citrus in winter, stone fruit in early summer, a soft shoulder in between.',
    'temperate-south':'Four real seasons with a generous middle. Spring greens, summer nightshades, autumn orchards, roots in winter.',
    'temperate-north':'A short, intense growing season. Everyone waits for June, everyone eats well through October.',
    cold:'A brief, glorious summer. Berries and roots do most of the work; the rest is stored, preserved, or foraged.'
  })[zone];
}

function produceForNow(lat, monthIdx, hemisphere){
  const zone = climateFor(lat);
  const table = SEASONAL[zone];
  // southern hemisphere: shift 6 months
  const m = hemisphere === 'S' ? ((monthIdx + 5) % 12) + 1 : monthIdx;
  const list = [...(table.byMonth[m] || []), ...table.all];
  // dedupe, keep order, cap
  const seen = new Set();
  const out = [];
  for (const item of list){
    const k = item.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k); out.push(item);
    if (out.length >= 12) break;
  }
  return { zone, items: out };
}
