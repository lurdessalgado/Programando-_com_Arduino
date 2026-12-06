import React from 'react';
import { CheckSquare, Square, Package, ListChecks, ShieldCheck, Info, Printer } from 'lucide-react';
import { LED_COLORS, LedColorId, LedPoint, SituationDefinition } from '../data/situations';
import { BreadboardGuideDiagram } from './BreadboardGuideDiagram';

interface MaterialsAndGuideProps {
  situation: SituationDefinition;
  leds: LedPoint[];
  ledColor: LedColorId;
  completedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  mode: 'materials' | 'guide';
}

export const MaterialsAndGuide: React.FC<MaterialsAndGuideProps> = ({
  situation,
  leds,
  ledColor,
  completedSteps,
  onToggleStep,
  mode,
}) => {
  const colorSpec = LED_COLORS[ledColor];
  const ledCount = leds.length;
  const currentPerLedMa = Math.round(((5.0 - colorSpec.forwardVoltage) / colorSpec.recommendedResistor) * 1000);
  const totalCurrentMa = ledCount * currentPerLedMa;
  const maxAllowedMa = 200;

  const materials = [
    {
      component: 'Placa Microcontroladora Arduino Uno R3 (ATmega328P)',
      spec: 'Tensão lógica 5 V · Pinos digitais D2 a D13 disponíveis',
      qty: 1,
      unit: 'un.',
    },
    {
      component: 'Protoboard (Placa de Ensaios)',
      spec: '400 ou 830 pontos com barramento lateral GND (−)',
      qty: 1,
      unit: 'un.',
    },
    {
      component: `LED difuso ${colorSpec.name}`,
      spec: `Tensão direta Vf ≈ ${colorSpec.forwardVoltage.toFixed(1)} V · Máx. 12 LEDs no projeto`,
      qty: ledCount,
      unit: 'un.',
    },
    {
      component: 'Resistência Elétrica 220 Ω (1/4 W)',
      spec: 'Código de cores: Vermelho · Vermelho · Castanho · Dourado',
      qty: ledCount,
      unit: 'un.',
    },
    {
      component: 'Cabos Jumper Macho–Macho',
      spec: `${ledCount} para os pinos D2–D${2 + ledCount - 1} + 2 para barramento GND`,
      qty: ledCount + 2,
      unit: 'un.',
    },
    {
      component: 'Cabo USB Tipo A para Tipo B',
      spec: 'Alimentação 5 V e carregamento do programa C++',
      qty: 1,
      unit: 'un.',
    },
  ];

  const assemblySteps = [
    {
      id: 'step_1',
      title: '1. Verificar componentes e desligar alimentação',
      detail:
        'Antes de iniciar qualquer ligação na protoboard, confirme que o cabo USB está desligado do computador. Separe os LEDs, as resistências de 220 Ω e os cabos.',
    },
    {
      id: 'step_2',
      title: `2. Dispor os ${ledCount} LEDs na forma "${situation.shortLabel}"`,
      detail:
        'Insira cada LED na protoboard respeitando a polaridade: a perna mais longa (ânodo +) fica orientada para o sinal digital e a perna mais curta ou lado chanfrado (cátodo −) fica ligada ao barramento azul de massa (GND).',
    },
    {
      id: 'step_3',
      title: `3. Colocar as ${ledCount} resistências de proteção (220 Ω)`,
      detail:
        'Ligue uma resistência de 220 Ω em série com o ânodo (+) de cada LED. Isto limita a corrente elétrica a cerca de ' +
        `${currentPerLedMa} mA por LED, protegendo o LED e o pino do Arduino.`,
    },
    {
      id: 'step_4',
      title: `4. Ligar os pinos digitais D2 a D${2 + ledCount - 1} do Arduino`,
      detail: `Com os cabos jumper, ligue o pino D2 ao primeiro LED (leds[0]), o pino D3 ao segundo (leds[1]), e assim sucessivamente até ao pino D${
        2 + ledCount - 1
      } (leds[${ledCount - 1}]). Evite os pinos D0 e D1 (comunicação série).`,
    },
    {
      id: 'step_5',
      title: '5. Fechar o circuito com o barramento GND comum',
      detail:
        'Ligue um cabo jumper preto do pino GND do Arduino Uno até ao barramento azul (−) da protoboard onde estão ligados todos os cátodos dos LEDs.',
    },
    {
      id: 'step_6',
      title: '6. Carregar o código C++ e testar passo a passo',
      detail:
        'Ligue o cabo USB ao computador, abra o Arduino IDE, cole o código gerado pelo simulador (que usa Array e ciclo for), faça o Upload e verifique se todos os LEDs acendem na ordem prevista.',
    },
  ];

  if (mode === 'materials') {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-sky-600" />
                Lista de Materiais — {situation.name}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Quantidades calculadas automaticamente para {ledCount} LEDs · Adequado ao nível do 10.º ano
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              Limite respeitado: {ledCount}/12 LEDs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Componente</th>
                  <th className="py-3 px-5">Especificação Técnica</th>
                  <th className="py-3 px-5 text-right">Quantidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {materials.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5 font-medium text-slate-900">{item.component}</td>
                    <td className="py-3.5 px-5 text-slate-600 text-xs">{item.spec}</td>
                    <td className="py-3.5 px-5 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {item.qty} {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ohm's Law & Power Budget Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Cálculo de Segurança Elétrica (Lei de Ohm)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cada pino digital do Arduino fornece <strong>5,0 V</strong>. Com uma resistência de{' '}
              <span className="font-mono font-semibold">220 Ω</span> e um LED {colorSpec.name.toLowerCase()} (
              <span className="font-mono">Vf ≈ {colorSpec.forwardVoltage.toFixed(1)} V</span>):
            </p>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs text-slate-800 space-y-1">
              <div>I_LED = (5,0 V − {colorSpec.forwardVoltage.toFixed(1)} V) / 220 Ω ≈ {currentPerLedMa} mA por pino</div>
              <div>
                I_total ({ledCount} LEDs acesos em simultâneo) = {ledCount} × {currentPerLedMa} mA ={' '}
                <strong>{totalCurrentMa} mA</strong>
              </div>
            </div>
            <p className="text-xs text-emerald-800 font-medium">
              Valor seguro: {totalCurrentMa} mA está abaixo do limite máximo contínuo de {maxAllowedMa} mA do ATmega328P.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600" />
              Mapeamento de Pinos no Array C++
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Esta tabela associa cada índice do Array <code className="font-mono text-slate-900">leds[]</code> ao
              respetivo pino físico no Arduino Uno:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
              {leds.map((led) => (
                <div
                  key={led.index}
                  className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono text-xs"
                >
                  <div className="text-slate-500">leds[{led.index}]</div>
                  <div className="font-semibold text-sky-700 mt-0.5">Pino D{led.pin}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Guide Mode
  const doneCount = assemblySteps.filter((s) => completedSteps[s.id]).length;

  return (
    <div className="space-y-6">
      {/* Header Banner for Guião de Montagem */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 print-only-clean">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-sky-600" />
            Guião de Montagem na Breadboard — {situation.name}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Esquema prático de ligação dos ânodos (+), cátodos (−) e das {ledCount} resistências de 220 Ω necessárias.
          </p>
        </div>
        <div className="flex items-center gap-3 no-print">
          <span className="text-xs font-mono font-semibold text-sky-700 tabular-nums">
            {doneCount} / {assemblySteps.length} etapas concluídas
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Guião
          </button>
        </div>
      </div>

      {/* Interactive Breadboard Diagram with Anodes, Cathodes and Resistors */}
      <BreadboardGuideDiagram situation={situation} leds={leds} ledColor={ledColor} />

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 print-only-clean">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Instruções Passo a Passo na Bancada
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Marque cada etapa à medida que monta e valida o circuito físico na breadboard.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-sky-700 tabular-nums">
            {doneCount} / {assemblySteps.length} concluídas
          </span>
        </div>

        <div className="space-y-3">
          {assemblySteps.map((step) => {
            const isDone = Boolean(completedSteps[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onToggleStep(step.id)}
                className={`w-full text-left flex items-start gap-3.5 p-4 rounded-xl border transition-colors cursor-pointer ${
                  isDone
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-slate-50/50 border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <div className="space-y-1">
                  <h3
                    className={`text-sm font-semibold ${
                      isDone ? 'text-emerald-950 line-through decoration-emerald-400/70' : 'text-slate-900'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modularity & Interoperability Note */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
        <h3 className="text-sm font-semibold text-slate-900">
          Modularidade e Interligação Futura
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Este projeto funciona de forma autónoma nos pinos digitais <span className="font-mono">D2–D{2 + ledCount - 1}</span>.
          Os pinos analógicos (<span className="font-mono">A0–A5</span>) e a comunicação série (<span className="font-mono">D0/D1</span>)
          permanecem livres para interligação futura com sensores, botões de pressão ou outros módulos Arduino já existentes na disciplina.
        </p>
      </div>
    </div>
  );
};
