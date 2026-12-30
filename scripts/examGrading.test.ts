import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeAndSerializeExam, gradeJlptExam, pairAnswers } from '../src/lib/examGradingUtils.ts';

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

test('review screens pair each answer with its own question', () => {
  const mc = (text: string, correct_index: number) => ({ type: 'multiple_choice', text, options: ['a', 'b', 'c'], correct_index });
  const questions = [{ type: 'system_config' }, mc('1', 1), { is_passage: true, text: 'P', sub_questions: [mc('2.1', 0), mc('2.2', 2)] }, mc('3', 2)];
  const rows = pairAnswers(questions, [1, [0, null], 2]);
  assert.deepEqual(rows.map((r) => [r.label, r.q.text, r.correct]), [['1', '1', true], ['2.1', '2.1', true], ['2.2', '2.2', false], ['3', '3', true]]);
});
