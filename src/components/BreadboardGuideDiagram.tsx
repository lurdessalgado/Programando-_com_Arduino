import React, { useState } from 'react';
import { LED_COLORS, LedColorId, LedPoint, SituationDefinition } from '../data/situations';

interface BreadboardGuideDiagramProps {
  situation: SituationDefinition;
  leds: LedPoint[];
  ledColor: LedColorId;
}

export const BreadboardGuideDiagram: React.FC<BreadboardGuideDiagramProps> = ({
  situation,
  leds,
  ledColor,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const colorSpec = LED_COLORS[ledColor];
  const ledCount = leds.length;

  // Map each LED (up to 12) to breadboard columns spaced cleanly across 30 columns (e.g. cols 2, 4, 6... or 2..26)
  const getLedColumns = (idx: number) => {
    const anodeCol = 3 + idx * 2; // e.g., 3, 5, 7 ... up to 25
    const cathodeCol = anodeCol + 1; // adjacent hole for short leg
    return { anodeCol, cathodeCol };
  };

  const selectedLed = leds[selectedIdx] ?? leds[0];
  const selectedCols = getLedColumns(selectedLed.index);

  // Total 28 columns rendered on the breadboard (1..28)
  const totalCols = 28;
  const boardX = 36;
  const boardY = 128;
  const colSpacing = 25;
  const getColX = (col: number) => boardX + 32 + (col - 1) * colSpacing;

  const gndRailY = boardY + 26;
  const rowAY = boardY + 62;
  const rowBY = boardY + 78;
  const rowCY = boardY + 94;
  const rowDY = boardY + 110;
  const rowEY = boardY + 126;
  // Central trench between rowE and rowF
  const rowFY = boardY + 158;
  const rowGY = boardY + 174;
  const rowHY = boardY + 190;
  const rowIY = boardY + 206;
  const rowJY = boardY + 222;

  return (
    <div className="space-y-6">
      {/* Main Interactive Breadboard Wiring Diagram */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden min-w-0 w-full">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Guião Visual de Montagem na Breadboard (Protoboard)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Mostra a ligação exata dos <strong>ânodos (+)</strong>, <strong>cátodos (−)</strong> e das{' '}
              <strong>{ledCount} resistências de 220 Ω</strong> necessárias para {situation.name}. Clique num LED para destacar a sua ligação.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-700 tabular-nums">
            <span>{ledCount} LEDs</span>
            <span aria-hidden="true">·</span>
            <span>{ledCount} Resistências 220 Ω</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-slate-50/40 space-y-4">
          {/* Interactive LED Quick-Select Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-600 mr-1">Destacar LED:</span>
            {leds.map((led) => {
              const isSelected = led.index === selectedLed.index;
              return (
                <button
                  key={led.index}
                  type="button"
                  onClick={() => setSelectedIdx(led.index)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-sky-600 text-white border-sky-600 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  LED{led.index + 1} (D{led.pin})
                </button>
              );
            })}
          </div>

          {/* Detailed Breadboard SVG */}
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 780 420"
              className="w-full min-w-[660px] h-auto rounded-lg border border-slate-200 bg-[#F8FAFC]"
              role="img"
              aria-label={`Guião na breadboard mostrando ligação de ânodos, cátodos e ${ledCount} resistências de 220 ohms`}
            >
              {/* Top Arduino Pin Header Bar */}
              <rect x="36" y="16" width="708" height="66" rx="8" fill="#006684" stroke="#004C63" strokeWidth="2" />
              <text x="52" y="38" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Outfit, sans-serif">
                ARDUINO UNO R3 — Pinos Digitais e Massa (GND)
              </text>
              <text x="52" y="54" fill="#BAE6FD" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Saída 5V (HIGH) → Resistência 220 Ω → Ânodo (+) | Cátodo (−) → Barramento Azul GND
              </text>

              {/* Arduino GND Header Pin */}
              <g>
                <rect x="64" y="62" width="32" height="16" rx="3" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.2" />
                <text x="80" y="73" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  GND
                </text>
              </g>

              {/* Arduino Digital Pins D2..D13 */}
              {leds.map((led) => {
                const { anodeCol } = getLedColumns(led.index);
                const pinX = getColX(anodeCol);
                const isSel = led.index === selectedLed.index;
                return (
                  <g key={`ard-pin-${led.pin}`}>
                    <rect
                      x={pinX - 13}
                      y="62"
                      width="26"
                      height="16"
                      rx="3"
                      fill={isSel ? '#0284C7' : '#0F172A'}
                      stroke={isSel ? '#FFFFFF' : '#7DD3FC'}
                      strokeWidth={isSel ? 1.5 : 1}
                    />
                    <text
                      x={pinX}
                      y="73"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      D{led.pin}
                    </text>
                  </g>
                );
              })}

              {/* Breadboard Plastic Body */}
              <rect
                x={boardX}
                y={boardY}
                width="708"
                height="268"
                rx="10"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="2"
              />

              {/* Breadboard Blue Minus (-) GND Rail */}
              <line x1={boardX + 20} y1={gndRailY - 10} x2={boardX + 688} y2={gndRailY - 10} stroke="#2563EB" strokeWidth="2.2" />
              <text x={boardX + 12} y={gndRailY + 4} fill="#1D4ED8" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −
              </text>
              <text x={boardX + 694} y={gndRailY + 4} fill="#1D4ED8" fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                GND
              </text>

              {/* Central Breadboard Trench */}
              <rect x={boardX + 16} y={rowEY + 10} width="676" height="12" rx="2" fill="#E2E8F0" />
              <text x={boardX + 354} y={rowEY + 19} textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                CANAL CENTRAL ISOLANTE (separa os pinos superiores dos inferiores)
              </text>

              {/* Row Labels (a..e, f..j) */}
              {[
                { label: 'a', y: rowAY },
                { label: 'b', y: rowBY },
                { label: 'c', y: rowCY },
                { label: 'd', y: rowDY },
                { label: 'e', y: rowEY },
                { label: 'f', y: rowFY },
                { label: 'g', y: rowGY },
                { label: 'h', y: rowHY },
                { label: 'i', y: rowIY },
                { label: 'j', y: rowJY },
              ].map((r) => (
                <text
                  key={r.label}
                  x={boardX + 14}
                  y={r.y + 3}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {r.label}
                </text>
              ))}

              {/* Breadboard Holes Grid + Column Numbers */}
              {Array.from({ length: totalCols }, (_, cIdx) => {
                const colNum = cIdx + 1;
                const cx = getColX(colNum);
                const isUsedCol =
                  colNum >= 3 &&
                  colNum <= 3 + (ledCount - 1) * 2 + 1;
                const isHighlightCol =
                  colNum === selectedCols.anodeCol || colNum === selectedCols.cathodeCol;

                return (
                  <g key={`col-${colNum}`}>
                    {/* Highlight vertical conductive strip for selected LED columns */}
                    {isHighlightCol && (
                      <>
                        <rect
                          x={cx - 7}
                          y={rowAY - 7}
                          width="14"
                          height={rowEY - rowAY + 14}
                          rx="3"
                          fill={colNum === selectedCols.anodeCol ? '#E0F2FE' : '#DBEAFE'}
                          stroke={colNum === selectedCols.anodeCol ? '#0284C7' : '#2563EB'}
                          strokeWidth="1"
                        />
                        <rect
                          x={cx - 7}
                          y={rowFY - 7}
                          width="14"
                          height={rowJY - rowFY + 14}
                          rx="3"
                          fill={colNum === selectedCols.anodeCol ? '#E0F2FE' : '#DBEAFE'}
                          stroke={colNum === selectedCols.anodeCol ? '#0284C7' : '#2563EB'}
                          strokeWidth="1"
                        />
                      </>
                    )}

                    {/* Column index */}
                    <text
                      x={cx}
                      y={boardY + 46}
                      textAnchor="middle"
                      fill={isHighlightCol ? '#0369A1' : isUsedCol ? '#475569' : '#94A3B8'}
                      fontSize="8.5"
                      fontWeight={isHighlightCol ? '700' : '500'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {colNum}
                    </text>

                    {/* GND rail hole */}
                    <circle cx={cx} cy={gndRailY} r="2.6" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.6" />

                    {/* Top rows a..e */}
                    {[rowAY, rowBY, rowCY, rowDY, rowEY].map((ry, rIdx) => (
                      <rect
                        key={`top-${colNum}-${rIdx}`}
                        x={cx - 2.3}
                        y={ry - 2.3}
                        width="4.6"
                        height="4.6"
                        rx="0.8"
                        fill="#334155"
                        fillOpacity="0.35"
                      />
                    ))}

                    {/* Bottom rows f..j */}
                    {[rowFY, rowGY, rowHY, rowIY, rowJY].map((ry, rIdx) => (
                      <rect
                        key={`bot-${colNum}-${rIdx}`}
                        x={cx - 2.3}
                        y={ry - 2.3}
                        width="4.6"
                        height="4.6"
                        rx="0.8"
                        fill="#334155"
                        fillOpacity="0.35"
                      />
                    ))}
                  </g>
                );
              })}

              {/* Common GND Jumper Wire: Arduino GND -> Breadboard Blue Rail (col 1) */}
              <path
                d={`M 80 78 C 80 106, ${getColX(1)} 106, ${getColX(1)} ${gndRailY}`}
                fill="none"
                stroke="#0F172A"
                strokeWidth="3"
              />
              <circle cx={getColX(1)} cy={gndRailY} r="3.8" fill="#0F172A" />

              {/* All LEDs, Resistors (220 Ohm), Anode/Cathode legs, and Jumper Wires */}
              {leds.map((led) => {
                const { anodeCol, cathodeCol } = getLedColumns(led.index);
                const ax = getColX(anodeCol);
                const kx = getColX(cathodeCol);
                const isSel = led.index === selectedLed.index;
                const opacity = isSel ? 1 : 0.72;

                return (
                  <g
                    key={`bb-led-${led.index}`}
                    style={{ opacity }}
                    onClick={() => setSelectedIdx(led.index)}
                    className="cursor-pointer"
                  >
                    {/* 1. Jumper Wire from Arduino Pin D(pin) to row j (bottom section) on anodeCol */}
                    <path
                      d={`M ${ax} 78 L ${ax} 112 L ${ax - 8} 122 L ${ax - 8} ${rowJY} L ${ax} ${rowJY}`}
                      fill="none"
                      stroke={isSel ? '#0284C7' : '#38BDF8'}
                      strokeWidth={isSel ? 2.6 : 1.6}
                    />
                    <circle cx={ax} cy={rowJY} r="3.2" fill={isSel ? '#0284C7' : '#0EA5E9'} />

                    {/* 2. 220 Ohm Resistor bridging Central Trench: row g (anodeCol) -> row d (anodeCol) */}
                    {/* Resistor leads */}
                    <line x1={ax} y1={rowGY} x2={ax} y2={rowDY} stroke="#64748B" strokeWidth="2.2" />
                    <circle cx={ax} cy={rowGY} r="2.8" fill="#475569" />
                    <circle cx={ax} cy={rowDY} r="2.8" fill="#475569" />
                    {/* Resistor ceramic body */}
                    <rect
                      x={ax - 5.5}
                      y={rowEY - 2}
                      width="11"
                      height="32"
                      rx="3"
                      fill="#FDE68A"
                      stroke="#92400E"
                      strokeWidth="1.2"
                    />
                    {/* 220 Ohm bands: Red, Red, Brown, Gold */}
                    <line x1={ax - 5} y1={rowEY + 5} x2={ax + 5} y2={rowEY + 5} stroke="#DC2626" strokeWidth="2.2" />
                    <line x1={ax - 5} y1={rowEY + 11} x2={ax + 5} y2={rowEY + 11} stroke="#DC2626" strokeWidth="2.2" />
                    <line x1={ax - 5} y1={rowEY + 17} x2={ax + 5} y2={rowEY + 17} stroke="#78350F" strokeWidth="2.2" />
                    <line x1={ax - 5} y1={rowEY + 24} x2={ax + 5} y2={rowEY + 24} stroke="#D97706" strokeWidth="1.8" />

                    {/* 3. LED Legs: Anode (+) in row b (anodeCol, longer leg), Cathode (-) in row b (cathodeCol, shorter leg) */}
                    {/* Anode leg (+) */}
                    <line x1={ax} y1={rowBY} x2={ax} y2={rowAY - 14} stroke="#475569" strokeWidth="2" />
                    <circle cx={ax} cy={rowBY} r="3" fill="#0284C7" />
                    {/* Cathode leg (-) */}
                    <line x1={kx} y1={rowBY} x2={kx} y2={rowAY - 14} stroke="#475569" strokeWidth="2" />
                    <circle cx={kx} cy={rowBY} r="3" fill="#1E293B" />

                    {/* 4. Black GND jumper from row a (cathodeCol) to Blue GND Rail */}
                    <line x1={kx} y1={rowAY} x2={kx} y2={gndRailY} stroke="#1E293B" strokeWidth={isSel ? 2.4 : 1.5} />
                    <circle cx={kx} cy={rowAY} r="2.8" fill="#1E293B" />
                    <circle cx={kx} cy={gndRailY} r="3" fill="#1E293B" />

                    {/* 5. LED Dome sitting above row a */}
                    <rect
                      x={ax - 3}
                      y={rowAY - 28}
                      width={(kx - ax) + 6}
                      height="16"
                      rx="7"
                      fill={colorSpec.hexOn}
                      fillOpacity={isSel ? 1 : 0.8}
                      stroke={isSel ? '#0F172A' : colorSpec.borderHex}
                      strokeWidth={isSel ? 2 : 1.2}
                    />
                    {/* Anode (+) / Cathode (-) polarity markers */}
                    <text x={ax - 6} y={rowAY - 5} fontSize="8.5" fontWeight="700" fill="#0369A1" fontFamily="IBM Plex Mono, monospace">
                      +
                    </text>
                    <text x={kx + 4} y={rowAY - 5} fontSize="8.5" fontWeight="700" fill="#1E293B" fontFamily="IBM Plex Mono, monospace">
                      −
                    </text>

                    {/* LED Number tag */}
                    <text
                      x={(ax + kx) / 2}
                      y={rowAY - 33}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight={isSel ? '700' : '600'}
                      fill={isSel ? '#0369A1' : '#334155'}
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      L{led.index + 1}
                    </text>
                  </g>
                );
              })}

              {/* Legend Bar inside Bottom of Breadboard */}
              <g transform={`translate(${boardX + 18}, ${boardY + 244})`}>
                <circle cx="6" cy="5" r="4" fill="#0284C7" />
                <text x="15" y="8" fontSize="9.5" fill="#334155" fontFamily="Plus Jakarta Sans, sans-serif">
                  Ânodo (+) perna longa (lado da resistência 220 Ω)
                </text>

                <circle cx="290" cy="5" r="4" fill="#1E293B" />
                <text x="299" y="8" fontSize="9.5" fill="#334155" fontFamily="Plus Jakarta Sans, sans-serif">
                  Cátodo (−) perna curta (ligado ao barramento azul GND)
                </text>

                <rect x="572" y="1" width="12" height="8" rx="2" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
                <text x="589" y="8" fontSize="9.5" fill="#334155" fontFamily="Plus Jakarta Sans, sans-serif">
                  Resistência 220 Ω
                </text>
              </g>
            </svg>
          </div>

          {/* Highlighted Connection Summary for Selected LED */}
          <div className="p-4 bg-white border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-semibold text-slate-900">
                Ligação detalhada do <span className="font-mono text-sky-700">LED {selectedLed.index + 1}</span> (Array{' '}
                <code className="font-mono">leds[{selectedLed.index}]</code>):
              </div>
              <div className="text-slate-600 flex flex-wrap items-center gap-2 font-mono">
                <span>Arduino Pino D{selectedLed.pin}</span>
                <span>→</span>
                <span>Coluna {selectedCols.anodeCol} (fila j)</span>
                <span>→</span>
                <span>Resistência 220 Ω (g → d)</span>
                <span>→</span>
                <span className="text-sky-700 font-semibold">Ânodo (+) Coluna {selectedCols.anodeCol} (b)</span>
                <span>→</span>
                <span className="text-slate-900 font-semibold">Cátodo (−) Coluna {selectedCols.cathodeCol} (b)</span>
                <span>→</span>
                <span>Barramento Azul GND</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Component Polarity & Resistor Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LED Anode & Cathode Identification */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h4 className="text-sm font-semibold text-slate-900">
            Como identificar o Ânodo (+) e o Cátodo (−) do LED
          </h4>

          <div className="flex items-center gap-5 p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <svg viewBox="0 0 130 120" className="w-28 h-24 shrink-0" aria-hidden="true">
              {/* LED Bulb */}
              <path
                d="M 40 52 L 40 28 A 25 25 0 0 1 90 28 L 90 52 Z"
                fill={colorSpec.hexOn}
                fillOpacity="0.85"
                stroke={colorSpec.borderHex}
                strokeWidth="2"
              />
              {/* Flat Rim on Cathode side */}
              <rect x="36" y="52" width="56" height="7" rx="1.5" fill={colorSpec.hexOn} stroke={colorSpec.borderHex} strokeWidth="1.5" />
              {/* Long Leg: Anode (+) */}
              <line x1="53" y1="59" x2="53" y2="110" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
              <text x="34" y="102" fill="#0284C7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                + (A)
              </text>
              {/* Short Leg: Cathode (-) */}
              <line x1="77" y1="59" x2="77" y2="92" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
              <text x="84" y="92" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                − (K)
              </text>
            </svg>

            <ul className="text-xs text-slate-700 space-y-2 leading-relaxed">
              <li>
                <strong className="text-sky-700">Ânodo (+):</strong> Perna <strong>mais comprida</strong>. Deve ser ligada à saída da <strong>resistência de 220 Ω</strong> (que vem do pino digital do Arduino).
              </li>
              <li>
                <strong className="text-slate-900">Cátodo (−):</strong> Perna <strong>mais curta</strong> (o rebordo plástico deste lado também é achatado/chanfrado). Liga ao barramento azul <strong>GND</strong>.
              </li>
            </ul>
          </div>
        </div>

        {/* Required Resistors Explanation */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h4 className="text-sm font-semibold text-slate-900">
            Resistências Necessárias ({ledCount} unidades de 220 Ω)
          </h4>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 150 40" className="w-36 h-10 shrink-0" aria-hidden="true">
                <line x1="4" y1="20" x2="35" y2="20" stroke="#64748B" strokeWidth="2.5" />
                <line x1="115" y1="20" x2="146" y2="20" stroke="#64748B" strokeWidth="2.5" />
                <rect x="35" y="8" width="80" height="24" rx="6" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
                <rect x="47" y="8" width="7" height="24" fill="#DC2626" />
                <rect x="61" y="8" width="7" height="24" fill="#DC2626" />
                <rect x="75" y="8" width="7" height="24" fill="#78350F" />
                <rect x="94" y="8" width="6" height="24" fill="#D97706" />
              </svg>
              <div className="text-xs text-slate-700">
                <div className="font-semibold text-slate-900">Código de Cores — 220 Ω (±5%)</div>
                <div className="font-mono text-slate-600 mt-0.5">Vermelho · Vermelho · Castanho · Dourado</div>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              É obrigatória <strong>1 resistência de 220 Ω em série para cada LED</strong> (total de{' '}
              <strong>{ledCount} resistências</strong> neste circuito). As resistências não têm polaridade e atravessam o canal central da breadboard, ligando o fio do pino digital ao ânodo (+) de cada LED.
            </p>
          </div>
        </div>
      </div>

      {/* Complete Breadboard Pin-by-Pin Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <h4 className="text-sm font-semibold text-slate-900">
            Mapa Completo de Ligações na Breadboard ({ledCount} LEDs)
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <th className="py-2.5 px-4">LED / Array</th>
                <th className="py-2.5 px-4">Pino Arduino</th>
                <th className="py-2.5 px-4">Resistência 220 Ω</th>
                <th className="py-2.5 px-4">Ânodo (+) Perna Longa</th>
                <th className="py-2.5 px-4">Cátodo (−) Perna Curta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {leds.map((led) => {
                const cols = getLedColumns(led.index);
                const isSel = led.index === selectedLed.index;
                return (
                  <tr
                    key={`row-${led.index}`}
                    onClick={() => setSelectedIdx(led.index)}
                    className={`cursor-pointer transition-colors ${
                      isSel ? 'bg-sky-50/80 text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold">
                      LED {led.index + 1} (leds[{led.index}])
                    </td>
                    <td className="py-2.5 px-4 text-sky-700 font-semibold">
                      D{led.pin} → Col. {cols.anodeCol} (j)
                    </td>
                    <td className="py-2.5 px-4">
                      Col. {cols.anodeCol} (g) ↔ Col. {cols.anodeCol} (d)
                    </td>
                    <td className="py-2.5 px-4 text-sky-800">
                      Col. {cols.anodeCol} (b)
                    </td>
                    <td className="py-2.5 px-4">
                      Col. {cols.cathodeCol} (b) → Azul GND
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
