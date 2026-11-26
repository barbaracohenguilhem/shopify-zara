import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cmToInches,
  findMatchingProductSize,
  formatMeasurementRange,
  getSizeGuideForProduct,
  recommendSizeFromMeasurements,
} from './sizeGuide';

test('cmToInches and formatMeasurementRange convert centimeters to inches accurately', () => {
  assert.equal(cmToInches(86), 33.9);
  assert.equal(formatMeasurementRange({ minCm: 86, maxCm: 89 }, 'cm'), '86–89');
  assert.equal(formatMeasurementRange({ minCm: 86, maxCm: 89 }, 'in'), '33.9–35.0');
  assert.equal(formatMeasurementRange({ minCm: 170, maxCm: 170 }, 'cm'), '170');
});

test('getSizeGuideForProduct selects department-specific charts and fit profiles', () => {
  const womanChart = getSizeGuideForProduct({
    department: 'woman',
    category: 'Outerwear',
    name: 'Oversized Wool Coat',
    description: 'Relaxed architectural wool coat',
  });
  assert.equal(womanChart.key, 'woman');
  assert.equal(womanChart.fitScaleLabel, 'Relaxed');
  assert.ok(womanChart.rows.length >= 5);

  const manChart = getSizeGuideForProduct({
    department: 'man',
    category: 'Tailoring',
    name: 'Wool Blazer',
    description: 'Clean structured tailoring',
  });
  assert.equal(manChart.key, 'man');
  assert.equal(manChart.columns.fourth, 'Sleeve');

  const kidsChart = getSizeGuideForProduct({
    department: 'kids',
    category: 'Knitwear',
    name: 'Merino Cardigan Set',
    description: 'Soft knit cardigan',
  });
  assert.equal(kidsChart.key, 'kids');
  assert.equal(kidsChart.columns.primary, 'Height');

  const homeChart = getSizeGuideForProduct({
    department: 'home',
    category: 'Objects',
    name: 'Travertine Vessel',
    description: 'Stoneware vase',
  });
  assert.equal(homeChart.key, 'objects');
});

test('findMatchingProductSize matches both international (XS/S/M/L) and Brazilian (PP/P/M/G) sizes', () => {
  const womanChart = getSizeGuideForProduct({
    department: 'woman',
    category: 'Dresses',
    name: 'Vestido Studio',
    description: 'Fitted silhouette',
  });
  const brSizes = [
    { label: 'PP', stock: 'in_stock' as const },
    { label: 'P', stock: 'in_stock' as const },
    { label: 'M', stock: 'low_stock' as const },
    { label: 'G', stock: 'out_of_stock' as const },
  ];

  const matchPP = findMatchingProductSize(womanChart.rows[0], brSizes);
  const matchP = findMatchingProductSize(womanChart.rows[1], brSizes);
  const matchM = findMatchingProductSize(womanChart.rows[2], brSizes);
  const matchG = findMatchingProductSize(womanChart.rows[3], brSizes);
  assert.equal(matchPP?.label, 'PP');
  assert.equal(matchP?.label, 'P');
  assert.equal(matchM?.label, 'M');
  assert.equal(matchG?.label, 'G');
});

test('recommendSizeFromMeasurements recommends accurate sizes in cm and inches', () => {
  const womanChart = getSizeGuideForProduct({
    department: 'woman',
    category: 'Dresses',
    name: 'Silk Dress',
    description: 'Bias cut dress',
  });

  // 88cm bust, 70cm waist, 96cm hip -> S / M
  const recCm = recommendSizeFromMeasurements(
    womanChart,
    { primary: 88, secondary: 70, tertiary: 96 },
    'cm',
  );
  assert.equal(recCm?.label, 'S / M');

  // ~38in bust (96.5cm), ~31in waist (78.7cm), ~41in hip (104.1cm) -> L / GG
  const recIn = recommendSizeFromMeasurements(
    womanChart,
    { primary: 38, secondary: 31, tertiary: 41 },
    'in',
  );
  assert.equal(recIn?.label, 'L / GG');

  // Empty inputs return null
  assert.equal(recommendSizeFromMeasurements(womanChart, {}, 'cm'), null);
});
