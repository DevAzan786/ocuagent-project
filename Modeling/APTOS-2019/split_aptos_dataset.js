/**
 * APTOS 2019 Dataset Stratified Train / Validation / Test Splitter (Node.js version)
 * 
 * Splits `train.csv` into `train_split.csv`, `val_split.csv`, and `test_split.csv`
 * with 70% Train, 15% Validation, and 15% Test ratios while maintaining exact class stratification.
 * 
 * Usage:
 *   node split_aptos_dataset.js
 */

const fs = require('fs');
const path = require('path');

const dataDir = __dirname;
const csvPath = path.join(dataDir, 'train.csv');

if (!fs.existsSync(csvPath)) {
  console.error(`❌ Error: train.csv not found at ${csvPath}`);
  process.exit(1);
}

const rawCsv = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
const headers = rawCsv[0].split(',').map(h => h.trim());
const rows = rawCsv.slice(1).map(line => {
  const parts = line.split(',').map(p => p.trim());
  return { id_code: parts[0], diagnosis: parseInt(parts[1], 10) };
});

console.log('=====================================================');
console.log('  APTOS 2019 STRATIFIED TRAIN / VAL / TEST SPLITTER  ');
console.log('=====================================================');
console.log(`Total Samples Loaded: ${rows.length}`);

// Group by class for stratification
const classGroups = { 0: [], 1: [], 2: [], 3: [], 4: [] };
rows.forEach(row => {
  if (classGroups[row.diagnosis] !== undefined) {
    classGroups[row.diagnosis].push(row);
  }
});

// Seeded shuffle function (Fisher-Yates)
function seededShuffle(array, seed = 42) {
  let m = array.length, t, i;
  let s = seed;
  const pseudoRandom = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  while (m) {
    i = Math.floor(pseudoRandom() * m--);
    t = array[m];
    array[m] = array[i];
    array[i] = t;
  }
  return array;
}

const trainRows = [];
const valRows = [];
const testRows = [];

// 70% Train, 15% Val, 15% Test per class
Object.keys(classGroups).forEach(cls => {
  const group = seededShuffle([...classGroups[cls]], 42);
  const total = group.length;
  const trainCount = Math.round(total * 0.70);
  const valCount = Math.round(total * 0.15);

  const trainPart = group.slice(0, trainCount);
  const valPart = group.slice(trainCount, trainCount + valCount);
  const testPart = group.slice(trainCount + valCount);

  trainRows.push(...trainPart);
  valRows.push(...valPart);
  testRows.push(...testPart);
});

console.log(`\nSplit Results:`);
console.log(`  Train Set:      ${trainRows.length} samples (${(trainRows.length / rows.length * 100).toFixed(2)}%)`);
console.log(`  Validation Set: ${valRows.length} samples (${(valRows.length / rows.length * 100).toFixed(2)}%)`);
console.log(`  Test Set:       ${testRows.length} samples (${(testRows.length / rows.length * 100).toFixed(2)}%)`);

function writeCsv(filename, data) {
  const outPath = path.join(dataDir, filename);
  const lines = [headers.join(',')];
  data.forEach(r => lines.push(`${r.id_code},${r.diagnosis}`));
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`✅ Saved: ${outPath}`);
}

console.log('\nGenerating Split CSV files...');
writeCsv('train_split.csv', trainRows);
writeCsv('val_split.csv', valRows);
writeCsv('test_split.csv', testRows);

console.log('\n=====================================================');
console.log('             SPLIT COMPLETED SUCCESSFULLY             ');
console.log('=====================================================');
