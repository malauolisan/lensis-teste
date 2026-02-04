
import { GoogleGenAI, Type } from "@google/genai";

export const generateQuestionWithAI = async (subject: string, topic: string) => {
  // FIX: Use process.env.API_KEY as per the coding guidelines, which resolves the 'import.meta.env' error.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Gere uma questão de múltipla escolha de nível profissional sobre ${subject}: ${topic} para um sistema de TRI.
               Forneça também os parâmetros TRI estimados (a, b, c) baseados na complexidade esperada.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.INTEGER, description: "Índice da resposta correta (0-3)" },
          parameters: {
            type: Type.OBJECT,
            properties: {
              a: { type: Type.NUMBER, description: "Discriminação (0.5 a 2.5)" },
              b: { type: Type.NUMBER, description: "Dificuldade (-3 a 3)" },
              c: { type: Type.NUMBER, description: "Chute (0.0 a 0.3)" }
            },
            required: ["a", "b", "c"]
          }
        },
        required: ["text", "options", "correctAnswer", "parameters"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const parseSaebItemsFromFile = async (base64Data: string, mimeType: string) => {
  // FIX: Use process.env.API_KEY as per the coding guidelines, which resolves the 'import.meta.env' error.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      },
      {
        text: `Você é um especialista em digitalização de avaliações do INEP/SAEB. 
        Analise este documento e extraia TODOS os itens de avaliação (questões) encontrados.
        Para cada item, identifique o enunciado, as 5 alternativas, o gabarito e os dados estatísticos (Escala SAEB, TCT, TRI).
        Retorne uma LISTA de objetos JSON seguindo rigorosamente o esquema definido.`
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.INTEGER },
            subject: { type: Type.STRING },
            descriptor: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            scaleScore: { type: Type.NUMBER },
            tct: {
              type: Type.OBJECT,
              properties: {
                difi: { type: Type.NUMBER },
                discr: { type: Type.NUMBER },
                abai: { type: Type.NUMBER },
                acim: { type: Type.NUMBER },
                bis: { type: Type.NUMBER }
              }
            },
            parameters: {
              type: Type.OBJECT,
              properties: {
                a: { type: Type.NUMBER },
                b: { type: Type.NUMBER },
                c: { type: Type.NUMBER }
              }
            }
          },
          required: ["text", "options", "correctAnswer"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const parseLessonPlanFromFile = async (base64Data: string, mimeType: string) => {
  // FIX: Use process.env.API_KEY as per the coding guidelines, which resolves the 'import.meta.env' error.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      },
      {
        text: `Atue como um Especialista Pedagógico Sênior. Analise este documento e extraia as informações necessárias para preencher um plano de aula estruturado.
        Caso o campo não esteja explícito, faça uma inferência inteligente baseada no contexto pedagógico.
        Retorne em JSON com os campos: title, duration, content, objectives, methodology, development, materials, evaluation, bibliography.`
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          duration: { type: Type.STRING },
          content: { type: Type.STRING },
          objectives: { type: Type.STRING },
          methodology: { type: Type.STRING },
          development: { type: Type.STRING },
          materials: { type: Type.STRING },
          evaluation: { type: Type.STRING },
          bibliography: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const analyzeExamResultsWithAI = async (stats: any, role: string) => {
  // FIX: Use process.env.API_KEY as per the coding guidelines, which resolves the 'import.meta.env' error.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Atue como um Consultor Estatístico e Pedagógico Sênior especializado em TRI. 
  Analise os seguintes dados de desempenho: ${JSON.stringify(stats)}. 
  Perfil do solicitante: ${role}.
  
  Forneça uma análise dividida em:
  1. Diagnóstico Geral (Proficiência Média vs Metas).
  2. Identificação de Alunos/Turmas em Risco.
  3. Recomendações de Intervenção Pedagógica Imediata.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
  });

  return response.text;
};

export const generateSyllabusWithAI = async (details: { grade: string; discipline: string; topics: string; type: 'aula' | 'curso' }) => {
  // FIX: Use process.env.API_KEY as per the coding guidelines, which resolves the 'import.meta.env' error.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `Você é um especialista pedagógico sênior. Crie um ${details.type === 'aula' ? 'plano de aula detalhado' : 'ementa de curso concisa'} para a disciplina de ${details.discipline}, voltado para alunos de ${details.grade}. Os tópicos centrais são: ${details.topics}. A resposta DEVE seguir o esquema JSON fornecido.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Título do plano." },
          duration: { type: Type.STRING, description: "Duração estimada. Ex: 2 h/a ou 1 semestre." },
          content: { type: Type.STRING, description: "Conteúdo programático ou temas da aula." },
          objectives: { type: Type.STRING, description: "Objetivos de aprendizagem claros e mensuráveis." },
          methodology: { type: Type.STRING, description: "Estratégias de ensino e metodologia." },
          bibliography: { type: Type.STRING, description: "Referências bibliográficas." },
        },
        required: ["title", "duration", "content", "objectives", "methodology", "bibliography"]
      }
    }
  });

  return JSON.parse(response.text);
};
