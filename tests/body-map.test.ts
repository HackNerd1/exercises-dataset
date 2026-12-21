import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {PART_BY_STRUCTURE} from '../src/features/exercises/body-parts';

const exercises = JSON.parse(readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8')) as {category: string}[];
const parts = new Set(Object.values(PART_BY_STRUCTURE));
const categories = new Set(exercises.map(exercise => exercise.category));

void test('every body-part category except cardio is painted by the model', () => {
  for (const category of categories) {
    if (category === 'cardio') continue;
    assert.ok(parts.has(category), `No anatomy structure maps to category ${category}`);
  }
});

void test('model parts only name dataset categories', () => {
  for (const part of parts) assert.ok(categories.has(part), `Unknown body part ${part}`);
});
