import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeAndSerializeExam, gradeJlptExam } from '../src/lib/examGradingUtils.ts';

test('config rows are neither graded nor counted, and a blank answer is simply wrong', () => {
  const mc = (correct_index: number) => ({ type: 'multiple_choice', options: ['x', 'y'], correct_index, points: 5 });
  const questions = [{ type: 'system_config' }, mc(0), mc(1), { type: 'pool_config', pool_id: 'pool-1' }];
  const g = gradeAndSerializeExam(questions, { 0: 0 });
  assert.equal(g.earnedPoints, 5);
  assert.equal(g.totalPoints, 10);
  assert.equal(g.answersArr.length, 2);
});

test('a blank passage answer is not filled from the next question', () => {
  const sub = { options: ['x', 'y'], correct_index: 1, points: 5 };
  const questions = [{ is_passage: true, sub_questions: [sub] }, { is_passage: true, sub_questions: [sub] }];
  assert.equal(gradeAndSerializeExam(questions, [[null], [1]]).earnedPoints, 5);
  assert.equal(gradeAndSerializeExam(questions, { '1_0': 1 }).earnedPoints, 5);
});

test('an N5 mock whose category is "written" uses the N4/N5 scale', () => {
  const q = (skill: string) => ({ skill, options: ['x', 'y'], correct_index: 0, points: 5 });
  const g = gradeJlptExam({ level: 'N5', exam_category: 'written', questions: [{ type: 'system_config', config: {} }, q('vocabulary'), q('reading'), q('listening')] }, { 0: 0, 2: 0 });
  assert.equal(g.breakdown.knowledge.score, 60);
  assert.equal(g.totalScore, 120);
  assert.deepEqual(g.answersArr, [0, null, 0]);
});
