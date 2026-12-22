import { lessons, questions } from './data/learning-content.js';

export const LEARNING_KEY='neritic-learning-v1';
export function normalizeProgress(value) {
  return Array.isArray(value)?[...new Set(value.filter(id=>lessons.some(l=>l.id===id)))]:[];
}
export function toggleLesson(progress,id) {
  if (!lessons.some(l=>l.id===id)) return progress;
  return progress.includes(id)?progress.filter(x=>x!==id):[...progress,id];
}
export const newQuiz=()=>({index:0,answers:[],complete:false});
export function answerQuiz(state,answer) {
  if (state.complete || !questions[state.index]?.a[answer]) return state;
  const answers=[...state.answers]; answers[state.index]=answer;
  return {...state,answers};
}
export function moveQuiz(state,direction) {
  if (direction<0) return {...state,index:Math.max(0,state.index-1),complete:false};
  if (state.answers[state.index]===undefined) return state;
  if (state.index===questions.length-1) return {...state,complete:true};
  return {...state,index:state.index+1};
}
export const quizScore=state=>questions.reduce((n,q,i)=>n+Number(state.answers[i]===q.correct),0);
