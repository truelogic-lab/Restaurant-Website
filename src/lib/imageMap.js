import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';

const localMap = {
  'food-1': foodOne,
  'food-2': foodTwo,
  'food-3': foodThree
};

const cycle = [foodOne, foodTwo, foodThree];

export function resolveImage(value, fallbackIndex = 0) {
  if (!value) return cycle[fallbackIndex % cycle.length];
  if (localMap[value]) return localMap[value];
  if (typeof value === 'string' && /^https?:\/\//i.test(value)) return value;
  return cycle[fallbackIndex % cycle.length];
}
