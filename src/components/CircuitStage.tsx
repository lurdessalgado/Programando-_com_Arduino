import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Copy,
  Check,
  Download,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  GitBranch,
  Wrench,
  BookOpen,
} from 'lucide-react';
import {
  EFFECTS,
  EffectId,
  LED_COLORS,
  LedColorId,
  LedPoint,
  SimulationFrame,
  SituationDefinition,
  generateArduinoCppCode,
} from '../data/situations';
import { DIAGNOSTIC_FAULTS, DiagnosticFault } from '../data/exercises';

interface CircuitStageProps {
  situation: SituationDefinition;
  leds: LedPoint[];
  effect: EffectId;
  onEffectChange: (e: EffectId) => void;
  ledColor: LedColorId;
  onLedColorChange: (c: LedColorId) => void;
  delayMs: number;
  onDelayChange: (ms: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: () => void;
  onReset: () => void;
  currentFrame: SimulationFrame;
  activeFaultId: DiagnosticFault['id'];
  onSelectFault: (id: DiagnosticFault['id']) => void;
  resolvedFaults: Record<string, boolean>;
  onResolveFault: (faultId: string) => void;
  circuitTested: boolean;
  onMarkCircuitTested: () => void;
  onOpenGuide: () => void;
}

export const CircuitStage: React.FC<CircuitStageProps> = ({
  situation,
  leds,
  effect,
  onEffectChange,
  ledColor,
  onLedColorChange,
  delayMs,
  onDelayChange,
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
  currentFrame,
  activeFaultId,
  onSelectFault,
  resolvedFaults,
  onResolveFault,
  circuitTested,
  onMarkCircuitTested,
  onOpenGuide,
}) => {
  const [stageView, setStageView] = useState<'board' | 'schematic'>('board');
  const [selectedLedIndex, setSelectedLedIndex] = useState<number | null>(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [faultAnswer, setFaultAnswer] = useState<number | null>(null);

  const colorSpec = LED_COLORS[ledColor];
  const cppCode = generateArduinoCppCode(situation, effect, delayMs);
  const codeLines = cppCode.split('\n');
  const activeFault = DIAGNOSTIC_FAULTS.find((f) => f.id === activeFaultId) ?? null;

  // Apply realistic fault symptoms to the simulation
  const getEffectiveLitSet = (): Set<number> => {
    if (activeFaultId === 'sem_gnd') {
      return new Set<number>(); // Open circuit: no LEDs light up
    }
    const base = new Set(currentFrame.activeIndices);
    if (activeFaultId === 'led_invertido') {
      base.delete(2); // Index 2 reversed polarity never lights up
    }
    return base;
  };

  const litSet = getEffectiveLitSet();
  const inspectedLed = selectedLedIndex !== null ? leds[selectedLedIndex] ?? leds[0] : leds[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(cppCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handleDownloadIno = () => {
    const blob = new Blob([cppCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projeto_arduino_${situation.id}.ino`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSelectFaultOption = (optIndex: number) => {
    if (!activeFault) return;
    setFaultAnswer(optIndex);
    if (optIndex === activeFault.correctIndex) {
      onResolveFault(activeFault.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Two-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Top Zone: Interactive Hardware & Schematic Stage (7 cols) */}
        <div className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Stage Toolbar */}
          <div className="min-h-[60px] flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setStageView('board')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageView === 'board'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                Placa e Protoboard
              </button>
              <button
                type="button"
                onClick={() => setStageView('schematic')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageView === 'schematic'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Esquema Elétrico
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
                <span>{leds.length} / 12 LEDs</span>
                <span aria-hidden="true">·</span>
                <span>Pinos D2–D{2 + leds.length - 1}</span>
              </div>
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Ver Guião
              </button>
            </div>
          </div>

          {/* Interactive SVG Canvas */}
          <div className="p-4 sm:p-5 bg-slate-50/40">
            {stageView === 'board' ? (
              <div className="w-full">
                <svg
                  viewBox="0 0 760 440"
                  className="w-full h-auto rounded-lg border border-slate-200 bg-[#F8FAFC]"
                  role="img"
                  aria-label={`Simulação Arduino para ${situation.name} com ${leds.length} LEDs`}
                >
                  {/* Subtle engineering grid */}
                  <defs>
                    <pattern id="grid20" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path
                        d="M 20 0 L 0 0 0 20"
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="0.6"
                      />
                    </pattern>
                    <radialGradient id="ledGlowGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={colorSpec.hexOn} stopOpacity="0.85" />
                      <stop offset="60%" stopColor={colorSpec.hexOn} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={colorSpec.hexOn} stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="760" height="440" fill="url(#grid20)" />

                  {/* ARDUINO UNO R3 (Left side) */}
                  <g transform="translate(24, 58)">
                    {/* PCB Base */}
                    <rect
                      x="0"
                      y="0"
                      width="215"
                      height="310"
                      rx="10"
                      fill="#006684"
                      stroke="#004C63"
                      strokeWidth="2"
                    />
                    {/* USB-B Port */}
                    <rect
                      x="26"
                      y="-14"
                      width="44"
                      height="28"
                      rx="3"
                      fill="#CBD5E1"
                      stroke="#64748B"
                      strokeWidth="1.5"
                    />
                    <text
                      x="48"
                      y="4"
                      textAnchor="middle"
                      fontSize="9"
                      fill="#334155"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      USB
                    </text>

                    {/* DC Barrel Jack */}
                    <rect
                      x="148"
                      y="-10"
                      width="36"
                      height="34"
                      rx="3"
                      fill="#1E293B"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />

                    {/* Board Title */}
                    <text
                      x="22"
                      y="52"
                      fill="#FFFFFF"
                      fontSize="14"
                      fontWeight="700"
                      fontFamily="Outfit, sans-serif"
                    >
                      ARDUINO
                    </text>
                    <text
                      x="22"
                      y="68"
                      fill="#BAE6FD"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      UNO R3
                    </text>

                    {/* ATmega328P Microcontroller */}
                    <rect
                      x="38"
                      y="108"
                      width="52"
                      height="146"
                      rx="4"
                      fill="#1E293B"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                    <text
                      x="64"
                      y="181"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                      transform="rotate(-90 64 181)"
                    >
                      ATMEGA328P
                    </text>

                    {/* Power LED ON */}
                    <circle cx="136" cy="58" r="4" fill="#10B981" />
                    <text x="145" y="61" fill="#E0F2FE" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                      ON
                    </text>

                    {/* Digital Header Pins (D13 down to D2 + GND) on right edge */}
                    <rect
                      x="184"
                      y="38"
                      width="20"
                      height="252"
                      rx="3"
                      fill="#0F172A"
                    />

                    {/* GND Pin */}
                    <g>
                      <rect
                        x="188"
                        y="44"
                        width="12"
                        height="12"
                        rx="2"
                        fill={activeFaultId === 'sem_gnd' ? '#EF4444' : '#334155'}
                        stroke="#64748B"
                        strokeWidth="1"
                      />
                      <text
                        x="178"
                        y="53"
                        textAnchor="end"
                        fill="#FDE68A"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        GND
                      </text>
                    </g>

                    {/* Pins D2 to D13 */}
                    {Array.from({ length: 12 }, (_, idx) => {
                      const pinNum = 2 + idx;
                      const pinY = 66 + idx * 18;
                      const led = leds.find((l) => l.pin === pinNum);
                      const isLit = led ? litSet.has(led.index) : false;
                      const isUsed = Boolean(led);

                      return (
                        <g key={pinNum}>
                          <rect
                            x="188"
                            y={pinY}
                            width="12"
                            height="12"
                            rx="2"
                            fill={
                              isLit
                                ? colorSpec.hexOn
                                : isUsed
                                ? '#38BDF8'
                                : '#334155'
                            }
                            stroke={isLit ? '#FFFFFF' : '#64748B'}
                            strokeWidth="1"
                          />
                          <text
                            x="178"
                            y={pinY + 9}
                            textAnchor="end"
                            fill={isUsed ? '#FFFFFF' : '#7DD3FC'}
                            fontSize="9"
                            fontWeight={isUsed ? '600' : '400'}
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            D{pinNum}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* PROTOBOARD / LED MATRIX PANEL (Right side) */}
                  <g transform="translate(310, 26)">
                    {/* Breadboard Outer Frame */}
                    <rect
                      x="0"
                      y="0"
                      width="426"
                      height="388"
                      rx="12"
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                    {/* Top GND Negative Bus Rail */}
                    <line
                      x1="22"
                      y1="26"
                      x2="404"
                      y2="26"
                      stroke="#2563EB"
                      strokeWidth="2.5"
                      strokeDasharray={activeFaultId === 'sem_gnd' ? '5 4' : undefined}
                    />
                    <text
                      x="22"
                      y="18"
                      fill="#1D4ED8"
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Barramento Comum GND (-)
                    </text>

                    {/* Bottom 5V / Signal Reference Label */}
                    <text
                      x="22"
                      y="374"
                      fill="#475569"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Situação: {situation.shortLabel} · Resistências em série: 220 Ω (1/4 W)
                    </text>

                    {/* Shape subtle guide lines between sequential LEDs */}
                    {leds.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        points={leds
                          .map((l) => `${40 + l.x * 3.45},${46 + l.y * 2.95}`)
                          .join(' ')}
                      />
                    )}
                  </g>

                  {/* Jumper Wire: Arduino GND to Breadboard GND Rail */}
                  {activeFaultId === 'sem_gnd' ? (
                    <g>
                      <path
                        d="M 218 108 C 255 108, 255 52, 290 52"
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                      />
                      <rect x="242" y="34" width="84" height="20" rx="4" fill="#FEF2F2" stroke="#FCA5A5" />
                      <text
                        x="284"
                        y="47"
                        textAnchor="middle"
                        fill="#B91C1C"
                        fontSize="9"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        GND DESLIGADO
                      </text>
                    </g>
                  ) : (
                    <path
                      d="M 218 108 C 260 108, 260 52, 332 52"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* Signal Wires, 220 Ohm Resistors & Interactive LEDs */}
                  {leds.map((led) => {
                    const pinStartY = 58 + 66 + (led.pin - 2) * 18 + 6;
                    const ledCx = 310 + 40 + led.x * 3.45;
                    const ledCy = 26 + 46 + led.y * 2.95;
                    const isLit = litSet.has(led.index);
                    const isSelected = inspectedLed?.index === led.index;
                    const isFaultyLed = activeFaultId === 'led_invertido' && led.index === 2;

                    return (
                      <g key={led.index}>
                        {/* Jumper Wire from Arduino Pin to LED */}
                        <path
                          d={`M 218 ${pinStartY} C 268 ${pinStartY}, 290 ${ledCy}, ${ledCx - 16} ${ledCy}`}
                          fill="none"
                          stroke={isLit ? colorSpec.hexOn : '#94A3B8'}
                          strokeWidth={isLit ? 2.4 : 1.3}
                          strokeOpacity={isLit ? 0.95 : 0.65}
                        />

                        {/* Inline 220 Ohm Resistor body near LED anode */}
                        <rect
                          x={ledCx - 24}
                          y={ledCy - 3.5}
                          width="13"
                          height="7"
                          rx="1.5"
                          fill="#FDE68A"
                          stroke="#B45309"
                          strokeWidth="0.9"
                        />
                        <line x1={ledCx - 21} y1={ledCy - 3.5} x2={ledCx - 21} y2={ledCy + 3.5} stroke="#DC2626" strokeWidth="1.2" />
                        <line x1={ledCx - 18} y1={ledCy - 3.5} x2={ledCx - 18} y2={ledCy + 3.5} stroke="#DC2626" strokeWidth="1.2" />
                        <line x1={ledCx - 15} y1={ledCy - 3.5} x2={ledCx - 15} y2={ledCy + 3.5} stroke="#92400E" strokeWidth="1.2" />

                        {/* Cathode return trace up to GND rail (subtle) */}
                        <line
                          x1={ledCx}
                          y1={ledCy - 11}
                          x2={ledCx}
                          y2={52}
                          stroke="#94A3B8"
                          strokeWidth="0.8"
                          strokeOpacity="0.35"
                        />

                        {/* LED Glow Halo when lit */}
                        {isLit && (
                          <circle
                            cx={ledCx}
                            cy={ledCy}
                            r="24"
                            fill="url(#ledGlowGrad)"
                          />
                        )}

                        {/* Selection Ring */}
                        {isSelected && (
                          <circle
                            cx={ledCx}
                            cy={ledCy}
                            r="16"
                            fill="none"
                            stroke="#0284C7"
                            strokeWidth="2"
                            strokeDasharray="3 2"
                          />
                        )}

                        {/* LED 5mm Dome (Clickable) */}
                        <g
                          onClick={() => setSelectedLedIndex(led.index)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={ledCx}
                            cy={ledCy}
                            r="11"
                            fill={isLit ? colorSpec.hexOn : colorSpec.hexOff}
                            fillOpacity={isLit ? 1 : 0.45}
                            stroke={isFaultyLed ? '#DC2626' : colorSpec.borderHex}
                            strokeWidth={isFaultyLed ? 2.5 : 1.5}
                          />
                          {/* Specular highlight */}
                          <circle
                            cx={ledCx - 3.5}
                            cy={ledCy - 3.5}
                            r="2.8"
                            fill="#FFFFFF"
                            fillOpacity={isLit ? 0.85 : 0.55}
                          />
                          {/* Index label inside/below LED */}
                          <text
                            x={ledCx}
                            y={ledCy + 21}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="600"
                            fill={isSelected ? '#0284C7' : '#334155'}
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            [{led.index}] D{led.pin}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  {/* Off-by-one fault banner inside SVG */}
                  {activeFaultId === 'off_by_one' && (
                    <g transform="translate(330, 344)">
                      <rect x="0" y="0" width="386" height="24" rx="4" fill="#FEF2F2" stroke="#FCA5A5" />
                      <text
                        x="10"
                        y="16"
                        fill="#B91C1C"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        AVISO C++: i &lt;= {leds.length} acede fora do Array leds[{leds.length}]!
                      </text>
                    </g>
                  )}
                </svg>

                {/* Inspected LED Detail Bar */}
                {inspectedLed && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-slate-900">
                        LED selecionado: <span className="font-mono">leds[{inspectedLed.index}]</span>
                      </span>
                      <span className="text-slate-400" aria-hidden="true">·</span>
                      <span className="text-slate-600 font-mono">
                        Pino Digital D{inspectedLed.pin}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">·</span>
                      <span className="text-slate-600">
                        Ânodo (+) → Resistência 220 Ω → D{inspectedLed.pin}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">·</span>
                      <span className="text-slate-600">
                        Cátodo (−) → Barramento GND
                      </span>
                    </div>
                    <span
                      className={`font-mono font-semibold ${
                        litSet.has(inspectedLed.index) ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {litSet.has(inspectedLed.index) ? 'ESTADO: HIGH (5V)' : 'ESTADO: LOW (0V)'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              /* SCHEMATIC VIEW */
              <div className="w-full">
                <svg
                  viewBox="0 0 760 440"
                  className="w-full h-auto rounded-lg border border-slate-200 bg-white"
                  role="img"
                  aria-label={`Esquema elétrico para ${situation.name}`}
                >
                  <defs>
                    <pattern id="schemGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <circle cx="1" cy="1" r="0.8" fill="#CBD5E1" />
                    </pattern>
                  </defs>
                  <rect width="760" height="440" fill="url(#schemGrid)" />

                  {/* Microcontroller Block on Left */}
                  <rect
                    x="32"
                    y="28"
                    width="150"
                    height="384"
                    rx="6"
                    fill="#F8FAFC"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <text
                    x="107"
                    y="54"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="#0F172A"
                    fontFamily="Outfit, sans-serif"
                  >
                    Arduino Uno R3
                  </text>
                  <text
                    x="107"
                    y="70"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Saídas Digitais 5V
                  </text>

                  {/* Common GND Vertical Rail on Right */}
                  <line
                    x1="640"
                    y1="40"
                    x2="640"
                    y2="395"
                    stroke={activeFaultId === 'sem_gnd' ? '#DC2626' : '#0F172A'}
                    strokeWidth="2.5"
                    strokeDasharray={activeFaultId === 'sem_gnd' ? '5 4' : undefined}
                  />
                  {/* GND Symbol at bottom */}
                  <line x1="624" y1="395" x2="656" y2="395" stroke="#0F172A" strokeWidth="2.5" />
                  <line x1="630" y1="402" x2="650" y2="402" stroke="#0F172A" strokeWidth="2" />
                  <line x1="636" y1="409" x2="644" y2="409" stroke="#0F172A" strokeWidth="1.5" />
                  <text
                    x="640"
                    y="426"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#0F172A"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    GND (0V)
                  </text>

                  {/* Rows for each LED (max 12) */}
                  {leds.map((led, idx) => {
                    const rowY = 92 + idx * 26;
                    const isLit = litSet.has(led.index);
                    const wireColor = isLit ? colorSpec.hexOn : '#64748B';

                    return (
                      <g key={led.index}>
                        {/* Pin label inside Arduino block */}
                        <text
                          x="170"
                          y={rowY + 4}
                          textAnchor="end"
                          fontSize="10"
                          fontWeight="600"
                          fill={isLit ? '#0284C7' : '#334155'}
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          D{led.pin} [leds[{led.index}]]
                        </text>
                        <circle
                          cx="182"
                          cy={rowY}
                          r="3.5"
                          fill={isLit ? colorSpec.hexOn : '#FFFFFF'}
                          stroke="#334155"
                          strokeWidth="1.5"
                        />

                        {/* Wire from Pin to Resistor */}
                        <line x1="185.5" y1={rowY} x2="290" y2={rowY} stroke={wireColor} strokeWidth={isLit ? 2.2 : 1.4} />

                        {/* IEC Resistor Rectangle (220 Ohm) */}
                        <rect
                          x="290"
                          y={rowY - 6}
                          width="54"
                          height="12"
                          fill="#FEF9C3"
                          stroke="#334155"
                          strokeWidth="1.4"
                        />
                        <text
                          x="317"
                          y={rowY + 3}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="600"
                          fill="#334155"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          R{idx + 1} 220Ω
                        </text>

                        {/* Wire from Resistor to LED Diode Symbol */}
                        <line x1="344" y1={rowY} x2="450" y2={rowY} stroke={wireColor} strokeWidth={isLit ? 2.2 : 1.4} />

                        {/* LED Diode Triangle + Cathode Bar */}
                        <polygon
                          points={`450,${rowY - 7} 450,${rowY + 7} 466,${rowY}`}
                          fill={isLit ? colorSpec.hexOn : '#E2E8F0'}
                          stroke="#334155"
                          strokeWidth="1.4"
                        />
                        <line x1="466" y1={rowY - 7} x2="466" y2={rowY + 7} stroke="#334155" strokeWidth="2" />
                        {/* Light Emission Arrows */}
                        <line x1="458" y1={rowY - 9} x2="464" y2={rowY - 14} stroke={isLit ? colorSpec.hexOn : '#94A3B8'} strokeWidth="1.2" />
                        <line x1="464" y1={rowY - 7} x2="470" y2={rowY - 12} stroke={isLit ? colorSpec.hexOn : '#94A3B8'} strokeWidth="1.2" />

                        <text
                          x="484"
                          y={rowY + 3.5}
                          fontSize="9.5"
                          fontWeight="600"
                          fill={isLit ? '#0F172A' : '#64748B'}
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          LED{idx + 1}
                        </text>

                        {/* Wire from LED Cathode to GND Bus */}
                        <line x1="466" y1={rowY} x2="640" y2={rowY} stroke={wireColor} strokeWidth={isLit ? 2.2 : 1.4} />
                        <circle cx="640" cy={rowY} r="2.8" fill="#0F172A" />
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          {/* Playback & Parameter Controls */}
          <div className="px-4 py-4 border-t border-slate-200 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Transport buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pausar' : 'Simular'}
                </button>
                <button
                  type="button"
                  onClick={onStep}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Passo (i++)
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>
              </div>

              {/* Verify / Mark circuit tested */}
              <button
                type="button"
                onClick={onMarkCircuitTested}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  circuitTested
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {circuitTested ? 'Circuito Testado e Validado' : 'Confirmar Teste do Circuito'}
              </button>
            </div>

            {/* Sliders & Color/Effect Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label htmlFor="effect-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Efeito Luminoso
                </label>
                <select
                  id="effect-select"
                  value={effect}
                  onChange={(e) => onEffectChange(e.target.value as EffectId)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {EFFECTS.map((ef) => (
                    <option key={ef.id} value={ef.id}>
                      {ef.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="color-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Cor dos LEDs (5 mm)
                </label>
                <select
                  id="color-select"
                  value={ledColor}
                  onChange={(e) => onLedColorChange(e.target.value as LedColorId)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {Object.values(LED_COLORS).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.forwardVoltage.toFixed(1)} V)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="delay-slider">Velocidade (delay)</label>
                  <span className="font-mono text-sky-700 tabular-nums">{delayMs} ms</span>
                </div>
                <input
                  id="delay-slider"
                  type="range"
                  min={100}
                  max={1000}
                  step={50}
                  value={delayMs}
                  onChange={(e) => onDelayChange(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right/Bottom Zone: C++ Code & Live Variable Watch (5 cols) */}
        <div className="lg:col-span-5 min-w-0 space-y-6">
          <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
            <div className="min-h-[60px] flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-slate-950/60">
              <div>
                <h3 className="text-sm font-semibold text-white">Código C++ para Arduino</h3>
                <p className="text-xs text-slate-400">
                  Array de {leds.length} posições e ciclo for
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Copiado' : 'Copiar'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadIno}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  .ino
                </button>
              </div>
            </div>

            {/* Live Variable Watch */}
            <div className="px-4 py-2.5 bg-slate-800/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-sky-300">{currentFrame.phaseLabel}</span>
              <span className="text-slate-300 tabular-nums">
                Acesos: {litSet.size}/{leds.length}
              </span>
            </div>

            {/* Code Listing */}
            <div className="p-3 overflow-x-auto max-h-[420px] overflow-y-auto text-xs leading-relaxed font-mono">
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isActive = lineNum === currentFrame.activeCodeLine;
                return (
                  <div
                    key={lineNum}
                    className={`flex items-start gap-3 px-2 py-0.5 rounded ${
                      isActive ? 'bg-sky-500/20 text-sky-100' : 'text-slate-300'
                    }`}
                  >
                    <span className="w-5 text-right select-none text-slate-500 tabular-nums shrink-0">
                      {lineNum}
                    </span>
                    <pre className="whitespace-pre-wrap break-words sm:whitespace-pre min-w-0">{line}</pre>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Diagnostic & Error Correction Module */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-sky-600" />
                  Testar e Corrigir Erros (Diagnóstico)
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Simule uma avaria comum de laboratório, observe o comportamento no circuito e identifique a correção.
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-slate-600 whitespace-nowrap tabular-nums">
                {Object.values(resolvedFaults).filter(Boolean).length}/{DIAGNOSTIC_FAULTS.length} resolvidos
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectFault('none');
                  setFaultAnswer(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeFaultId === 'none'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Funcionamento Normal
              </button>
              {DIAGNOSTIC_FAULTS.map((fault, i) => {
                const isResolved = Boolean(resolvedFaults[fault.id]);
                return (
                  <button
                    key={fault.id}
                    type="button"
                    onClick={() => {
                      onSelectFault(fault.id);
                      setFaultAnswer(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      activeFaultId === fault.id
                        ? 'bg-amber-600 text-white border-amber-600'
                        : isResolved
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isResolved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    Avaria {i + 1}
                  </button>
                );
              })}
            </div>

            {activeFault && (
              <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg space-y-3">
                <div>
                  <p className="text-xs font-semibold text-amber-900">{activeFault.title}</p>
                  <p className="text-xs text-slate-700 mt-1">
                    <strong>Sintoma observado:</strong> {activeFault.symptom}
                  </p>
                </div>
                <p className="text-xs font-medium text-slate-900">{activeFault.question}</p>
                <div className="space-y-2">
                  {activeFault.options.map((opt, idx) => {
                    const isSelected = faultAnswer === idx;
                    const isCorrect = idx === activeFault.correctIndex;
                    let btnClass = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                    if (faultAnswer !== null) {
                      if (isSelected && isCorrect) {
                        btnClass = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                      } else if (isSelected && !isCorrect) {
                        btnClass = 'bg-red-50 border-red-300 text-red-900';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectFaultOption(idx)}
                        className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${btnClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {faultAnswer !== null && (
                  <p
                    className={`text-xs font-medium ${
                      faultAnswer === activeFault.correctIndex ? 'text-emerald-800' : 'text-red-700'
                    }`}
                  >
                    {faultAnswer === activeFault.correctIndex
                      ? `Correto! ${activeFault.fixDescription}`
                      : 'Incorreto. Observe o esquema e o código ao lado e tente novamente.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
