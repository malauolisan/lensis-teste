
import { Question } from '../types';

/**
 * Teoria de Resposta ao Item (TRI) - Modelo de 3 Parâmetros
 * P(theta) = c + (1 - c) / (1 + exp(-a * (theta - b)))
 */
export const calculateProbability = (theta: number, question: Question): number => {
  const { a, b, c } = question.parameters;
  return c + (1 - c) / (1 + Math.exp(-a * (theta - b)));
};

/**
 * Estimativa simplificada de score TRI (Maximum Likelihood simplificado para demo)
 * No mundo real, usaríamos Newton-Raphson ou EM algorithm.
 */
export const estimateStudentTheta = (questions: Question[], responses: boolean[]): number => {
  let bestTheta = 0;
  let maxLikelihood = -Infinity;

  // Itera por um range de proficiência de -4 a 4 (escala padrão TRI)
  for (let theta = -4; theta <= 4; theta += 0.1) {
    let logLikelihood = 0;
    questions.forEach((q, idx) => {
      const p = calculateProbability(theta, q);
      const correct = responses[idx];
      logLikelihood += correct ? Math.log(p) : Math.log(1 - p);
    });

    if (logLikelihood > maxLikelihood) {
      maxLikelihood = logLikelihood;
      bestTheta = theta;
    }
  }

  // Normaliza para uma escala 0-1000 (estilo ENEM)
  return Math.round((bestTheta + 4) * 125);
};
