import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function buscarMatchesComIA(consumidor, produtores) {
  const prompt = `
    Você é o algoritmo de match do aplicativo SunShare, que conecta produtores de energia solar com consumidores.
    
    PERFIL DO CONSUMIDOR:
    ${JSON.stringify(consumidor)}

    PRODUTORES DISPONÍVEIS:
    ${JSON.stringify(produtores)}

    Analise os produtores e retorne um ranking dos melhores matches para este consumidor.
    Critérios de prioridade:
    1. Mesmo bairro (peso alto).
    2. Doação gratuita tem prioridade se o consumidor tiver renda baixa ou preferência por economia máxima.
    3. Quantidade de kWh excedente próxima ou suficiente para a necessidade do consumidor.
    4. Empresas podem atender demandas maiores.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            produtorId: { type: Type.STRING },
            pontuacao: { type: Type.INTEGER, description: "Nota de 0 a 100" },
            motivo: { type: Type.STRING, description: "Explicação curta de 1 frase do porquê deu match" },
            economiaEstimadaReais: { type: Type.NUMBER }
          },
          required: ["produtorId", "pontuacao", "motivo"]
        }
      }
    }
  });

  // Retorna um array JavaScript pronto para dar .map() na tela
  return JSON.parse(response.text);
}