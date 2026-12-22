import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, questions } from '../src/data/learning-content.js';
import { normalizeProgress, toggleLesson, newQuiz, answerQuiz, moveQuiz, quizScore } from '../src/learning-state.js';
import { quizContent } from '../src/learning.js';
import { copy } from '../src/i18n.js';

test('learning content has bilingual sources and answer explanations',()=>{
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
  for (const l of lessons) {
    assert.equal(l.text.length,2);
    assert.ok(l.source.startsWith('https://'));
  }
  for (const q of questions) {
    assert.ok(q.a[q.correct]);
    assert.equal(q.why.length,2);
  }
});

test('lesson progress contains only known, unique lessons',()=>{
  assert.deepEqual(normalizeProgress(['polyps','polyps','unknown']),['polyps']);
  assert.deepEqual(toggleLesson(['polyps'],'polyps'),[]);
  assert.deepEqual(toggleLesson([],'mangroves'),['mangroves']);
});

test('quiz requires answers, supports revision and reports a score',()=>{
  let quiz=newQuiz();
  assert.equal(moveQuiz(quiz,1).index,0);
  for (const q of questions) quiz=moveQuiz(answerQuiz(quiz,q.correct),1);
  assert.equal(quiz.complete,true);
  assert.equal(quizScore(quiz),questions.length);
  assert.match(quizContent(copy.en,0,quiz),/Score/);
  let revised=moveQuiz(answerQuiz(newQuiz(),1),1);
  revised=answerQuiz(moveQuiz(revised,-1),questions[0].correct);
  assert.equal(quizScore(revised),1);
});
