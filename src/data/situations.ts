export type SituationCategory =
  | 'geometrica'
  | 'inicial'
  | 'cruz_x'
  | 'crucifixo'
  | 'sinaletica'
  | 'idolo';

export type EffectId =
  | 'sequencial'
  | 'vai_e_vem'
  | 'alternado'
  | 'acumulacao'
  | 'simultaneo';

export type LedColorId = 'vermelho' | 'verde' | 'amarelo' | 'azul';

export interface LedPoint {
  index: number;
  pin: number;
  x: number; // 0..100 coordinate on visual board
  y: number; // 0..100 coordinate on visual board
}

export interface SituationDefinition {
  id: string;
  category: SituationCategory;
  categoryLabel: string;
  name: string;
  shortLabel: string;
  description: string;
  learningNote: string;
  points: { x: number; y: number }[];
}

export interface LedColorSpec {
  id: LedColorId;
  name: string;
  forwardVoltage: number;
  hexOn: string;
  hexGlow: string;
  hexOff: string;
  borderHex: string;
  recommendedResistor: number;
}

export interface EffectSpec {
  id: EffectId;
  name: string;
  shortDesc: string;
  forConcept: string;
}

export const MAX_ARDUINO_LEDS = 12;
export const START_DIGITAL_PIN = 2; // Pins D2..D13 (avoiding D0/D1 RX/TX)

export const CATEGORY_LABELS: Record<SituationCategory, string> = {
  geometrica: 'Figura Geométrica',
  inicial: 'Inicial do Nome',
  cruz_x: 'Cruz ou "X"',
  crucifixo: 'Crucifixo',
  sinaletica: 'Sinalética',
  idolo: 'Número de Ídolo',
};

export const LED_COLORS: Record<LedColorId, LedColorSpec> = {
  vermelho: {
    id: 'vermelho',
    name: 'Vermelho (5 mm)',
    forwardVoltage: 2.0,
    hexOn: '#EF4444',
    hexGlow: 'rgba(239, 68, 68, 0.55)',
    hexOff: '#FCA5A5',
    borderHex: '#B91C1C',
    recommendedResistor: 220,
  },
  verde: {
    id: 'verde',
    name: 'Verde (5 mm)',
    forwardVoltage: 2.1,
    hexOn: '#10B981',
    hexGlow: 'rgba(16, 185, 129, 0.55)',
    hexOff: '#6EE7B7',
    borderHex: '#047857',
    recommendedResistor: 220,
  },
  amarelo: {
    id: 'amarelo',
    name: 'Amarelo (5 mm)',
    forwardVoltage: 2.1,
    hexOn: '#F59E0B',
    hexGlow: 'rgba(245, 158, 11, 0.55)',
    hexOff: '#FDE68A',
    borderHex: '#B45309',
    recommendedResistor: 220,
  },
  azul: {
    id: 'azul',
    name: 'Azul (5 mm)',
    forwardVoltage: 3.0,
    hexOn: '#0EA5E9',
    hexGlow: 'rgba(14, 165, 233, 0.55)',
    hexOff: '#7DD3FC',
    borderHex: '#0369A1',
    recommendedResistor: 220,
  },
};

export const EFFECTS: EffectSpec[] = [
  {
    id: 'sequencial',
    name: 'Sequencial (Crescente)',
    shortDesc: 'Acende um LED de cada vez do índice 0 até N-1.',
    forConcept: 'Ciclo for simples: for (int i = 0; i < totalLeds; i++)',
  },
  {
    id: 'vai_e_vem',
    name: 'Vai e Vem (Ping-Pong)',
    shortDesc: 'Percorre o Array para a frente e regressa em sentido inverso.',
    forConcept: 'Dois ciclos for: incremento (i++) e decremento (i--)',
  },
  {
    id: 'alternado',
    name: 'Pares e Ímpares',
    shortDesc: 'Alterna entre os LEDs de índice par e de índice ímpar no Array.',
    forConcept: 'Ciclo for com passo de 2: i += 2',
  },
  {
    id: 'acumulacao',
    name: 'Acumulação Progressiva',
    shortDesc: 'Mantém os LEDs anteriores acesos até completar a figura e depois apaga.',
    forConcept: 'Dois ciclos for consecutivos para ligar e desligar em sequência',
  },
  {
    id: 'simultaneo',
    name: 'Piscar em Bloco',
    shortDesc: 'Liga e desliga todos os LEDs da figura em simultâneo.',
    forConcept: 'Ciclo for rápido para atualizar todas as saídas digitais',
  },
];

export const SITUATIONS: SituationDefinition[] = [
  // Figuras Geométricas
  {
    id: 'triangulo',
    category: 'geometrica',
    categoryLabel: 'Figura Geométrica',
    name: 'Triângulo Equilátero',
    shortLabel: 'Triângulo',
    description: 'Contorno triangular com 9 LEDs dispostos ao longo dos três vértices e arestas.',
    learningNote: 'A ordem dos pinos no Array segue o perímetro no sentido horário.',
    points: [
      { x: 50, y: 14 },
      { x: 63, y: 36 },
      { x: 76, y: 58 },
      { x: 88, y: 80 },
      { x: 69, y: 80 },
      { x: 50, y: 80 },
      { x: 31, y: 80 },
      { x: 12, y: 80 },
      { x: 31, y: 47 },
    ],
  },
  {
    id: 'quadrado',
    category: 'geometrica',
    categoryLabel: 'Figura Geométrica',
    name: 'Quadrado',
    shortLabel: 'Quadrado',
    description: 'Moldura quadrada com 8 LEDs distribuídos pelos 4 cantos e pontos médios.',
    learningNote: 'Permite visualizar facilmente índices pares (cantos) e ímpares (lados).',
    points: [
      { x: 20, y: 20 },
      { x: 50, y: 20 },
      { x: 80, y: 20 },
      { x: 80, y: 50 },
      { x: 80, y: 80 },
      { x: 50, y: 80 },
      { x: 20, y: 80 },
      { x: 20, y: 50 },
    ],
  },
  {
    id: 'reta',
    category: 'geometrica',
    categoryLabel: 'Figura Geométrica',
    name: 'Segmento de Reta',
    shortLabel: 'Reta',
    description: 'Linha horizontal alinhada com 10 LEDs equidistantes na protoboard.',
    learningNote: 'Ideal para compreender o efeito Vai e Vem e o índice linear do Array.',
    points: [
      { x: 10, y: 50 },
      { x: 19, y: 50 },
      { x: 28, y: 50 },
      { x: 37, y: 50 },
      { x: 46, y: 50 },
      { x: 55, y: 50 },
      { x: 64, y: 50 },
      { x: 73, y: 50 },
      { x: 82, y: 50 },
      { x: 91, y: 50 },
    ],
  },
  {
    id: 'circunferencia',
    category: 'geometrica',
    categoryLabel: 'Figura Geométrica',
    name: 'Circunferência (12 LEDs)',
    shortLabel: 'Circunferência',
    description: 'Anel circular completo utilizando o limite máximo de 12 LEDs, como um mostrador de relógio.',
    learningNote: 'Utiliza exatamente todos os pinos digitais recomendados (D2 a D13).',
    points: Array.from({ length: 12 }, (_, idx) => {
      const angle = ((idx * 30 - 90) * Math.PI) / 180;
      return {
        x: Math.round(50 + 35 * Math.cos(angle)),
        y: Math.round(50 + 35 * Math.sin(angle)),
      };
    }),
  },

  // Iniciais de Nomes
  {
    id: 'inicial_a',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "A"',
    shortLabel: 'Letra A',
    description: 'Traçado da letra A maiúscula com 9 LEDs (vértice superior, pernas laterais e barra central).',
    learningNote: 'A aplicação não recolhe nem guarda o nome completo do aluno.',
    points: [
      { x: 22, y: 84 },
      { x: 31, y: 58 },
      { x: 40, y: 36 },
      { x: 50, y: 16 },
      { x: 60, y: 36 },
      { x: 69, y: 58 },
      { x: 78, y: 84 },
      { x: 41, y: 58 },
      { x: 59, y: 58 },
    ],
  },
  {
    id: 'inicial_e',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "E"',
    shortLabel: 'Letra E',
    description: 'Traçado da letra E maiúscula com 10 LEDs organizados em coluna e três barras horizontais.',
    learningNote: 'A sequência no Array percorre a haste vertical e os braços horizontais.',
    points: [
      { x: 70, y: 18 },
      { x: 48, y: 18 },
      { x: 28, y: 18 },
      { x: 28, y: 39 },
      { x: 28, y: 50 },
      { x: 50, y: 50 },
      { x: 65, y: 50 },
      { x: 28, y: 66 },
      { x: 28, y: 82 },
      { x: 52, y: 82 },
    ],
  },
  {
    id: 'inicial_j',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "J"',
    shortLabel: 'Letra J',
    description: 'Traçado da letra J maiúscula com 8 LEDs formando a barra superior e a curva inferior.',
    learningNote: 'Forma simples com 8 saídas digitais (D2 a D9), deixando margem de corrente.',
    points: [
      { x: 32, y: 18 },
      { x: 50, y: 18 },
      { x: 68, y: 18 },
      { x: 62, y: 38 },
      { x: 62, y: 58 },
      { x: 58, y: 78 },
      { x: 40, y: 82 },
      { x: 28, y: 70 },
    ],
  },
  {
    id: 'inicial_l',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "L"',
    shortLabel: 'Letra L',
    description: 'Traçado da letra L maiúscula com 7 LEDs formando um ângulo reto de 90 graus.',
    learningNote: 'Excelente circuito inicial para testar ligações rápidas na protoboard.',
    points: [
      { x: 30, y: 16 },
      { x: 30, y: 34 },
      { x: 30, y: 52 },
      { x: 30, y: 70 },
      { x: 30, y: 84 },
      { x: 50, y: 84 },
      { x: 70, y: 84 },
    ],
  },
  {
    id: 'inicial_m',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "M"',
    shortLabel: 'Letra M',
    description: 'Traçado da letra M maiúscula com 11 LEDs, desenhando as duas colunas e o vértice central.',
    learningNote: 'Quase no limite de 12 LEDs: exige organização cuidada dos cabos na protoboard.',
    points: [
      { x: 20, y: 82 },
      { x: 20, y: 60 },
      { x: 20, y: 38 },
      { x: 20, y: 18 },
      { x: 35, y: 34 },
      { x: 50, y: 52 },
      { x: 65, y: 34 },
      { x: 80, y: 18 },
      { x: 80, y: 38 },
      { x: 80, y: 60 },
      { x: 80, y: 82 },
    ],
  },
  {
    id: 'inicial_r',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "R"',
    shortLabel: 'Letra R',
    description: 'Traçado da letra R maiúscula com 10 LEDs (haste vertical, arco superior e perna diagonal).',
    learningNote: 'Demonstra como um Array unidimensional mapeia uma figura bidimensional.',
    points: [
      { x: 28, y: 84 },
      { x: 28, y: 62 },
      { x: 28, y: 40 },
      { x: 28, y: 18 },
      { x: 50, y: 18 },
      { x: 68, y: 26 },
      { x: 66, y: 44 },
      { x: 48, y: 50 },
      { x: 60, y: 67 },
      { x: 74, y: 84 },
    ],
  },
  {
    id: 'inicial_s',
    category: 'inicial',
    categoryLabel: 'Inicial do Nome',
    name: 'Inicial "S"',
    shortLabel: 'Letra S',
    description: 'Traçado curvo da letra S com 10 LEDs em forma de serpente.',
    learningNote: 'O efeito sequencial cria um movimento fluido contínuo de cima para baixo.',
    points: [
      { x: 70, y: 20 },
      { x: 50, y: 16 },
      { x: 30, y: 24 },
      { x: 32, y: 42 },
      { x: 50, y: 50 },
      { x: 68, y: 58 },
      { x: 70, y: 76 },
      { x: 50, y: 84 },
      { x: 30, y: 78 },
    ],
  },

  // Cruz ou X
  {
    id: 'cruz',
    category: 'cruz_x',
    categoryLabel: 'Cruz ou "X"',
    name: 'Cruz Simétrica (+)',
    shortLabel: 'Cruz (+)',
    description: 'Cruz simétrica com 9 LEDs: um ponto central e 2 LEDs em cada direção cardeal.',
    learningNote: 'Os índices 0..4 formam o eixo vertical e 5..8 completam o eixo horizontal.',
    points: [
      { x: 50, y: 16 },
      { x: 50, y: 33 },
      { x: 50, y: 50 },
      { x: 50, y: 67 },
      { x: 50, y: 84 },
      { x: 16, y: 50 },
      { x: 33, y: 50 },
      { x: 67, y: 50 },
      { x: 84, y: 50 },
    ],
  },
  {
    id: 'letra_x',
    category: 'cruz_x',
    categoryLabel: 'Cruz ou "X"',
    name: 'Símbolo "X"',
    shortLabel: 'Símbolo X',
    description: 'Duas diagonais cruzadas com 9 LEDs partilhando o LED central.',
    learningNote: 'Permite alternar as duas diagonais usando os índices do Array.',
    points: [
      { x: 20, y: 20 },
      { x: 35, y: 35 },
      { x: 50, y: 50 },
      { x: 65, y: 65 },
      { x: 80, y: 80 },
      { x: 80, y: 20 },
      { x: 65, y: 35 },
      { x: 35, y: 65 },
      { x: 20, y: 80 },
    ],
  },

  // Crucifixo
  {
    id: 'crucifixo',
    category: 'crucifixo',
    categoryLabel: 'Crucifixo',
    name: 'Crucifixo Clássico',
    shortLabel: 'Crucifixo',
    description: 'Crucifixo latino com 10 LEDs, com haste vertical alongada abaixo da travessa horizontal.',
    learningNote: 'A assimetria vertical distingue-o da cruz simétrica, usando 10 pinos digitais.',
    points: [
      { x: 50, y: 14 },
      { x: 50, y: 32 },
      { x: 50, y: 50 },
      { x: 50, y: 68 },
      { x: 50, y: 86 },
      { x: 20, y: 32 },
      { x: 35, y: 32 },
      { x: 65, y: 32 },
      { x: 80, y: 32 },
    ],
  },

  // Sinalética
  {
    id: 'seta',
    category: 'sinaletica',
    categoryLabel: 'Sinalética',
    name: 'Seta Direcional (→)',
    shortLabel: 'Seta (→)',
    description: 'Seta de orientação luminosa com 9 LEDs apontando para a direita.',
    learningNote: 'O efeito de acumulação simula sinalética de trânsito ou saída de emergência.',
    points: [
      { x: 14, y: 50 },
      { x: 32, y: 50 },
      { x: 50, y: 50 },
      { x: 68, y: 50 },
      { x: 86, y: 50 },
      { x: 68, y: 32 },
      { x: 54, y: 18 },
      { x: 68, y: 68 },
      { x: 54, y: 82 },
    ],
  },
  {
    id: 'exclamacao',
    category: 'sinaletica',
    categoryLabel: 'Sinalética',
    name: 'Ponto de Exclamação (!)',
    shortLabel: 'Exclamação (!)',
    description: 'Sinal de alerta com 8 LEDs: barra vertical superior e ponto inferior destacado.',
    learningNote: 'Ótimo exemplo para usar o efeito Piscar em Bloco como sinalizador de aviso.',
    points: [
      { x: 50, y: 14 },
      { x: 50, y: 27 },
      { x: 50, y: 40 },
      { x: 50, y: 53 },
      { x: 50, y: 65 },
      { x: 50, y: 84 },
    ],
  },

  // Números de Ídolos
  {
    id: 'idolo_7',
    category: 'idolo',
    categoryLabel: 'Número de Ídolo',
    name: 'Número 7 (Cristiano Ronaldo)',
    shortLabel: 'Número 7',
    description: 'Dígito 7 icónico composto por 9 LEDs na barra superior e na diagonal descendente.',
    learningNote: 'Associa um símbolo desportivo conhecido à indexação sequencial em C++.',
    points: [
      { x: 24, y: 18 },
      { x: 42, y: 18 },
      { x: 60, y: 18 },
      { x: 76, y: 18 },
      { x: 66, y: 34 },
      { x: 57, y: 50 },
      { x: 48, y: 66 },
      { x: 39, y: 82 },
    ],
  },
  {
    id: 'idolo_10',
    category: 'idolo',
    categoryLabel: 'Número de Ídolo',
    name: 'Número 10 (Maradona / Messi)',
    shortLabel: 'Número 10',
    description: 'Dígito 10 completo utilizando exatamente o máximo permitido de 12 LEDs (4 no "1" e 8 no "0").',
    learningNote: 'Demonstra o aproveitamento integral do limite de 12 LEDs sem sobrecarregar o Arduino.',
    points: [
      // "1" (4 LEDs)
      { x: 16, y: 32 },
      { x: 26, y: 18 },
      { x: 26, y: 50 },
      { x: 26, y: 82 },
      // "0" (8 LEDs)
      { x: 62, y: 18 },
      { x: 78, y: 26 },
      { x: 82, y: 50 },
      { x: 78, y: 74 },
      { x: 62, y: 82 },
      { x: 46, y: 74 },
      { x: 42, y: 50 },
      { x: 46, y: 26 },
    ],
  },
];

export function getSituationLeds(situation: SituationDefinition): LedPoint[] {
  return situation.points.slice(0, MAX_ARDUINO_LEDS).map((pt, index) => ({
    index,
    pin: START_DIGITAL_PIN + index,
    x: pt.x,
    y: pt.y,
  }));
}

export interface SimulationFrame {
  activeIndices: number[];
  loopIndex: number | null;
  phaseLabel: string;
  activeCodeLine: number; // 1-indexed line in generated C++ code
}

export function generateSimulationFrames(
  ledCount: number,
  effect: EffectId
): SimulationFrame[] {
  const frames: SimulationFrame[] = [];

  if (effect === 'sequencial') {
    for (let i = 0; i < ledCount; i++) {
      frames.push({
        activeIndices: [i],
        loopIndex: i,
        phaseLabel: `Ciclo for: i = ${i} (Pino D${START_DIGITAL_PIN + i} HIGH)`,
        activeCodeLine: 15,
      });
    }
  } else if (effect === 'vai_e_vem') {
    for (let i = 0; i < ledCount; i++) {
      frames.push({
        activeIndices: [i],
        loopIndex: i,
        phaseLabel: `Ida (i++): i = ${i} (Pino D${START_DIGITAL_PIN + i})`,
        activeCodeLine: 15,
      });
    }
    for (let i = ledCount - 2; i >= 1; i--) {
      frames.push({
        activeIndices: [i],
        loopIndex: i,
        phaseLabel: `Volta (i--): i = ${i} (Pino D${START_DIGITAL_PIN + i})`,
        activeCodeLine: 22,
      });
    }
  } else if (effect === 'alternado') {
    const evens = Array.from({ length: ledCount }, (_, i) => i).filter((i) => i % 2 === 0);
    const odds = Array.from({ length: ledCount }, (_, i) => i).filter((i) => i % 2 !== 0);
    frames.push({
      activeIndices: evens,
      loopIndex: 0,
      phaseLabel: `Índices pares ligados (${evens.join(', ')})`,
      activeCodeLine: 15,
    });
    frames.push({
      activeIndices: odds,
      loopIndex: 1,
      phaseLabel: `Índices ímpares ligados (${odds.join(', ')})`,
      activeCodeLine: 22,
    });
  } else if (effect === 'acumulacao') {
    const acc: number[] = [];
    for (let i = 0; i < ledCount; i++) {
      acc.push(i);
      frames.push({
        activeIndices: [...acc],
        loopIndex: i,
        phaseLabel: `A acumular: ${acc.length}/${ledCount} LEDs acesos`,
        activeCodeLine: 15,
      });
    }
    for (let i = 0; i < ledCount; i++) {
      const remaining = acc.slice(i + 1);
      frames.push({
        activeIndices: remaining,
        loopIndex: i,
        phaseLabel: `A apagar sequencialmente: i = ${i}`,
        activeCodeLine: 21,
      });
    }
  } else if (effect === 'simultaneo') {
    const all = Array.from({ length: ledCount }, (_, i) => i);
    frames.push({
      activeIndices: all,
      loopIndex: ledCount - 1,
      phaseLabel: `Todos os ${ledCount} LEDs ligados (HIGH)`,
      activeCodeLine: 15,
    });
    frames.push({
      activeIndices: [],
      loopIndex: ledCount - 1,
      phaseLabel: `Todos os ${ledCount} LEDs desligados (LOW)`,
      activeCodeLine: 21,
    });
  }

  return frames;
}

export function generateArduinoCppCode(
  situation: SituationDefinition,
  effect: EffectId,
  delayMs: number
): string {
  const leds = getSituationLeds(situation);
  const pinsStr = leds.map((l) => l.pin).join(', ');
  const count = leds.length;

  const header = `// Projeto Final, programando com Arduino.
// Situação: ${situation.name} (${count} LEDs | Limite máx.: 12 LEDs)
// Disciplina de Eletrónica - 10.º Ano | Lógica executada 100% no Arduino (sem IA)

const int totalLeds = ${count};
int leds[totalLeds] = {${pinsStr}};
const int tempo = ${delayMs};

void setup() {
  for (int i = 0; i < totalLeds; i++) {
    pinMode(leds[i], OUTPUT);
  }
}

void loop() {`;

  if (effect === 'sequencial') {
    return `${header}
  // Efeito Sequencial: percorre o Array do índice 0 até totalLeds - 1
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], HIGH);
    delay(tempo);
    digitalWrite(leds[i], LOW);
  }
}`;
  }

  if (effect === 'vai_e_vem') {
    return `${header}
  // Ida: ciclo for crescente (i++)
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], HIGH);
    delay(tempo);
    digitalWrite(leds[i], LOW);
  }
  // Volta: ciclo for decrescente (i--)
  for (int i = totalLeds - 2; i >= 1; i--) {
    digitalWrite(leds[i], HIGH);
    delay(tempo);
    digitalWrite(leds[i], LOW);
  }
}`;
  }

  if (effect === 'alternado') {
    return `${header}
  // Liga índices pares e desliga ímpares
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], (i % 2 == 0) ? HIGH : LOW);
  }
  delay(tempo);

  // Liga índices ímpares e desliga pares
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], (i % 2 != 0) ? HIGH : LOW);
  }
  delay(tempo);
}`;
  }

  if (effect === 'acumulacao') {
    return `${header}
  // Fase 1: Acende progressivamente mantendo os anteriores ligados
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], HIGH);
    delay(tempo);
  }
  // Fase 2: Apaga progressivamente pela mesma ordem
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], LOW);
    delay(tempo);
  }
}`;
  }

  // simultaneo
  return `${header}
  // Liga todos os LEDs através do ciclo for
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], HIGH);
  }
  delay(tempo);

  // Desliga todos os LEDs através do ciclo for
  for (int i = 0; i < totalLeds; i++) {
    digitalWrite(leds[i], LOW);
  }
  delay(tempo);
}`;
}
