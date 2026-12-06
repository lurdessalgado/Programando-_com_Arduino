import { EffectId, SituationDefinition, START_DIGITAL_PIN } from './situations';

export type CompetencyArea = 'for' | 'array' | 'circuito';

export interface ExerciseQuestion {
  id: string;
  area: CompetencyArea;
  areaLabel: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DiagnosticFault {
  id: 'none' | 'led_invertido' | 'sem_gnd' | 'off_by_one';
  title: string;
  symptom: string;
  question: string;
  options: string[];
  correctIndex: number;
  fixDescription: string;
}

export const DIAGNOSTIC_FAULTS: DiagnosticFault[] = [
  {
    id: 'led_invertido',
    title: 'Erro 1: Polaridade invertida no LED de índice 2',
    symptom: 'Todos os LEDs acendem na sequência esperada, exceto o LED do índice 2 (pino D4), que permanece sempre apagado.',
    question: 'Qual é a causa mais provável e como corrigir este erro na protoboard?',
    options: [
      'O LED 2 foi montado com a perna curta (cátodo) no lado da resistência/pino D4 e a perna longa (ânodo) no GND. Deve rodar-se o LED 180°.',
      'O ciclo for saltou o índice 2 automaticamente porque o número 2 é par.',
      'A resistência de 220 Ω queimou o pino D4 do Arduino.',
    ],
    correctIndex: 0,
    fixDescription: 'Um LED é um díodo emissor de luz: só conduz corrente elétrica do ânodo (+) para o cátodo (-). Ao rodá-lo na protoboard, volta a acender normalmente.',
  },
  {
    id: 'sem_gnd',
    title: 'Erro 2: Falta de massa comum (GND)',
    symptom: 'O código compila e corre no Arduino, o LED TX/L pisca, mas nenhum dos LEDs da protoboard acende.',
    question: 'O que falta verificar imediatamente nas ligações físicas?',
    options: [
      'Aumentar o delay(tempo) para 5000 ms no código C++.',
      'Ligar o barramento azul (-) da protoboard ao pino GND do Arduino para fechar o circuito elétrico.',
      'Ligar o pino 5V diretamente ao pino D2.',
    ],
    correctIndex: 1,
    fixDescription: 'Sem ligação de retorno ao GND (massa comum), o circuito fica aberto e não há circulação de corrente elétrica pelos LEDs.',
  },
  {
    id: 'off_by_one',
    title: 'Erro 3: Erro "off-by-one" no ciclo for',
    symptom: 'O código usa a condição "i <= totalLeds" em vez de "i < totalLeds" ao percorrer o Array.',
    question: 'Qual é a consequência desta condição incorreta em C++?',
    options: [
      'O programa tenta ler leds[totalLeds], acedendo a uma posição de memória fora do Array (lixo de memória) e pode ativar um pino indevido.',
      'O Arduino desliga automaticamente o cabo USB por segurança.',
      'Todos os LEDs passam a acender com o dobro do brilho.',
    ],
    correctIndex: 0,
    fixDescription: 'Como um Array de N elementos vai do índice 0 até N-1, a condição correta num ciclo for é sempre i < totalLeds.',
  },
];

export function generateExercises(
  situation: SituationDefinition,
  ledCount: number,
  effect: EffectId
): ExerciseQuestion[] {
  const lastPin = START_DIGITAL_PIN + ledCount - 1;
  const lastIndex = ledCount - 1;
  const totalCurrentMa = ledCount * 15;
  const samplePins = Array.from({ length: ledCount }, (_, i) => START_DIGITAL_PIN + i).join(', ');

  return [
    {
      id: `q_for_1_${situation.id}`,
      area: 'for',
      areaLabel: 'Ciclo de Controlo for',
      prompt: `Para o projeto "${situation.name}" com ${ledCount} LEDs, quantas vezes é executado o corpo do ciclo for abaixo?`,
      codeSnippet: `for (int i = 0; i < ${ledCount}; i++) {\n  pinMode(leds[i], OUTPUT);\n}`,
      options: [
        `${ledCount} vezes (para i de 0 até ${lastIndex})`,
        `${ledCount + 1} vezes (para i de 0 até ${ledCount})`,
        `${ledCount - 1} vezes (para i de 1 até ${lastIndex})`,
        `12 vezes, porque é o limite máximo do Arduino`,
      ],
      correctIndex: 0,
      explanation: `A variável i começa em 0 e avança de 1 em 1 enquanto for estritamente menor que ${ledCount} (0, 1, ..., ${lastIndex}), perfazendo exatamente ${ledCount} iterações.`,
    },
    {
      id: `q_for_2_${situation.id}_${effect}`,
      area: 'for',
      areaLabel: 'Ciclo de Controlo for',
      prompt: 'Se pretendermos percorrer o Array de LEDs no sentido inverso (do último LED para o primeiro), qual deve ser o cabeçalho do ciclo for?',
      codeSnippet: `const int totalLeds = ${ledCount};`,
      options: [
        `for (int i = totalLeds; i > 0; i++)`,
        `for (int i = totalLeds - 1; i >= 0; i--)`,
        `for (int i = 0; i < totalLeds; i--)`,
        `for (int i = 1; i <= totalLeds; i--)`,
      ],
      correctIndex: 1,
      explanation: `O último elemento válido está no índice totalLeds - 1 (${lastIndex}) e o primeiro está no índice 0. Por isso, iniciamos em totalLeds - 1, continuamos enquanto i >= 0 e decrementamos com i--.`,
    },
    {
      id: `q_arr_1_${situation.id}`,
      area: 'array',
      areaLabel: 'Estrutura de Dados Array',
      prompt: `Considerando a declaração do Array para "${situation.name}", qual é o pino digital do Arduino guardado em leds[2]?`,
      codeSnippet: `int leds[${ledCount}] = {${samplePins}};`,
      options: [
        `Pino D${START_DIGITAL_PIN + 1}`,
        `Pino D${START_DIGITAL_PIN + 2}`,
        `Pino D${START_DIGITAL_PIN + 3}`,
        `Pino D2`,
      ],
      correctIndex: 1,
      explanation: `Em C++, os índices de um Array começam sempre em 0: leds[0] = D${START_DIGITAL_PIN}, leds[1] = D${START_DIGITAL_PIN + 1} e leds[2] = D${START_DIGITAL_PIN + 2}.`,
    },
    {
      id: `q_arr_2_${situation.id}`,
      area: 'array',
      areaLabel: 'Estrutura de Dados Array',
      prompt: `Qual é o índice máximo válido para aceder ao último LED (${lastPin}) no Array leds[${ledCount}]?`,
      codeSnippet: `int leds[${ledCount}] = {${samplePins}};`,
      options: [
        `leds[${ledCount}]`,
        `leds[${lastIndex}]`,
        `leds[12]`,
        `leds[1]`,
      ],
      correctIndex: 1,
      explanation: `Um Array com ${ledCount} posições é indexado de 0 a ${lastIndex}. Aceder a leds[${ledCount}] provocaria leitura fora dos limites do Array.`,
    },
    {
      id: `q_cir_1_${situation.id}`,
      area: 'circuito',
      areaLabel: 'Circuito e Eletrónica',
      prompt: `No circuito "${situation.name}" (${ledCount} LEDs com resistências de 220 Ω, ~15 mA cada), porque é obrigatório respeitar o limite máximo de 12 LEDs no Arduino Uno?`,
      options: [
        'Porque o compilador C++ só aceita Arrays até 12 elementos.',
        `Para não ultrapassar a corrente elétrica máxima suportada pelos pinos de I/O do microcontrolador (~200 mA no total; aqui consome no máximo ~${totalCurrentMa} mA).`,
        'Porque cada LED necessita obrigatoriamente de 12 Volts para acender.',
        'Porque a protoboard só possui 12 orifícios no barramento GND.',
      ],
      correctIndex: 1,
      explanation: `O microcontrolador ATmega328P do Arduino Uno tem um limite total de ~200 mA nos pinos de alimentação/saída. Com ${ledCount} LEDs a ~15 mA cada, o consumo máximo simultâneo é ~${totalCurrentMa} mA, mantendo o funcionamento seguro.`,
    },
    {
      id: `q_cir_2_${situation.id}`,
      area: 'circuito',
      areaLabel: 'Circuito e Eletrónica',
      prompt: 'Qual é a função da resistência de 220 Ω ligada em série com cada LED?',
      options: [
        'Aumentar a velocidade do ciclo for no código C++.',
        'Limitar a corrente elétrica que atravessa o LED e o pino do Arduino, evitando que ambos se danifiquem.',
        'Converter o sinal digital em sinal Wi-Fi.',
        'Substituir a ligação ao pino GND do Arduino.',
      ],
      correctIndex: 1,
      explanation: 'Sem resistência limitadora, um LED ligado diretamente a 5V absorveria corrente excessiva, podendo queimar o LED e danificar a porta digital do Arduino.',
    },
  ];
}
