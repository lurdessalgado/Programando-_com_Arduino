import React, { useState } from 'react';
import { Grid, RotateCcw, Sparkles } from 'lucide-react';
import { MAX_ARDUINO_LEDS } from '../data/situations';

export interface GridCell {
  row: number; // 0..4
  col: number; // 0..4
}

interface CustomSituationBuilderProps {
  customTitle: string;
  onTitleChange: (title: string) => void;
  cells: GridCell[];
  onCellsChange: (cells: GridCell[]) => void;
}

// Deterministic 5x5 LED presets (every preset strictly <= 12 LEDs)
const CUSTOM_PRESETS: { id: string; label: string; cells: GridCell[] }[] = [
  {
    id: 'coracao',
    label: 'Coração',
    cells: [
      { row: 0, col: 1 },
      { row: 0, col: 3 },
      { row: 1, col: 0 },
      { row: 1, col: 2 },
      { row: 1, col: 4 },
      { row: 2, col: 0 },
      { row: 2, col: 4 },
      { row: 3, col: 1 },
      { row: 3, col: 3 },
      { row: 4, col: 2 },
    ],
  },
  {
    id: 'casa',
    label: 'Casa',
    cells: [
      { row: 0, col: 2 },
      { row: 1, col: 1 },
      { row: 1, col: 3 },
      { row: 2, col: 0 },
      { row: 2, col: 4 },
      { row: 3, col: 0 },
      { row: 3, col: 4 },
      { row: 4, col: 0 },
      { row: 4, col: 1 },
      { row: 4, col: 2 },
      { row: 4, col: 3 },
      { row: 4, col: 4 },
    ],
  },
  {
    id: 'seta_cima',
    label: 'Seta ↑',
    cells: [
      { row: 0, col: 2 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 2, col: 0 },
      { row: 2, col: 2 },
      { row: 2, col: 4 },
      { row: 3, col: 2 },
      { row: 4, col: 2 },
    ],
  },
  {
    id: 'losango',
    label: 'Losango',
    cells: [
      { row: 0, col: 2 },
      { row: 1, col: 1 },
      { row: 1, col: 3 },
      { row: 2, col: 0 },
      { row: 2, col: 4 },
      { row: 3, col: 1 },
      { row: 3, col: 3 },
      { row: 4, col: 2 },
    ],
  },
  {
    id: 'sorriso',
    label: 'Sorriso :)',
    cells: [
      { row: 0, col: 1 },
      { row: 0, col: 3 },
      { row: 1, col: 1 },
      { row: 1, col: 3 },
      { row: 3, col: 0 },
      { row: 3, col: 4 },
      { row: 4, col: 1 },
      { row: 4, col: 2 },
      { row: 4, col: 3 },
    ],
  },
];

// Deterministic 5x5 character strokes (each <= 12 LEDs)
const CHAR_MAP_5X5: Record<string, GridCell[]> = {
  A: [
    { row: 4, col: 0 }, { row: 3, col: 0 }, { row: 2, col: 0 }, { row: 1, col: 1 }, { row: 0, col: 2 },
    { row: 1, col: 3 }, { row: 2, col: 4 }, { row: 3, col: 4 }, { row: 4, col: 4 }, { row: 2, col: 2 },
  ],
  B: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
    { row: 0, col: 2 }, { row: 1, col: 3 }, { row: 2, col: 2 }, { row: 3, col: 3 }, { row: 4, col: 2 },
  ],
  C: [
    { row: 0, col: 3 }, { row: 0, col: 2 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 },
    { row: 4, col: 2 }, { row: 4, col: 3 },
  ],
  D: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
    { row: 0, col: 2 }, { row: 1, col: 3 }, { row: 2, col: 4 }, { row: 3, col: 3 }, { row: 4, col: 2 },
  ],
  E: [
    { row: 0, col: 3 }, { row: 0, col: 1 }, { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 },
    { row: 2, col: 2 }, { row: 3, col: 0 }, { row: 4, col: 0 }, { row: 4, col: 1 }, { row: 4, col: 3 },
  ],
  F: [
    { row: 0, col: 3 }, { row: 0, col: 1 }, { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 },
    { row: 2, col: 2 }, { row: 3, col: 0 }, { row: 4, col: 0 },
  ],
  G: [
    { row: 0, col: 3 }, { row: 0, col: 1 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 },
    { row: 4, col: 1 }, { row: 4, col: 3 }, { row: 3, col: 4 }, { row: 2, col: 4 }, { row: 2, col: 2 },
  ],
  H: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
    { row: 2, col: 1 }, { row: 2, col: 3 }, { row: 0, col: 4 }, { row: 1, col: 4 }, { row: 2, col: 4 },
    { row: 3, col: 4 }, { row: 4, col: 4 },
  ],
  I: [
    { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }, { row: 1, col: 2 }, { row: 2, col: 2 },
    { row: 3, col: 2 }, { row: 4, col: 1 }, { row: 4, col: 2 }, { row: 4, col: 3 },
  ],
  K: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
    { row: 0, col: 3 }, { row: 1, col: 2 }, { row: 2, col: 1 }, { row: 3, col: 2 }, { row: 4, col: 3 },
  ],
  N: [
    { row: 4, col: 0 }, { row: 3, col: 0 }, { row: 2, col: 0 }, { row: 1, col: 0 }, { row: 0, col: 0 },
    { row: 1, col: 1 }, { row: 2, col: 2 }, { row: 3, col: 3 }, { row: 4, col: 4 }, { row: 3, col: 4 },
    { row: 1, col: 4 }, { row: 0, col: 4 },
  ],
  O: [
    { row: 0, col: 1 }, { row: 0, col: 3 }, { row: 1, col: 4 }, { row: 2, col: 4 }, { row: 3, col: 4 },
    { row: 4, col: 3 }, { row: 4, col: 1 }, { row: 3, col: 0 }, { row: 2, col: 0 }, { row: 1, col: 0 },
  ],
  P: [
    { row: 4, col: 0 }, { row: 3, col: 0 }, { row: 2, col: 0 }, { row: 1, col: 0 }, { row: 0, col: 0 },
    { row: 0, col: 2 }, { row: 0, col: 3 }, { row: 1, col: 4 }, { row: 2, col: 3 }, { row: 2, col: 1 },
  ],
  T: [
    { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }, { row: 0, col: 4 },
    { row: 1, col: 2 }, { row: 2, col: 2 }, { row: 3, col: 2 }, { row: 4, col: 2 },
  ],
  U: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 1 },
    { row: 4, col: 2 }, { row: 4, col: 3 }, { row: 3, col: 4 }, { row: 2, col: 4 }, { row: 1, col: 4 },
    { row: 0, col: 4 },
  ],
  V: [
    { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 1 }, { row: 3, col: 1 }, { row: 4, col: 2 },
    { row: 3, col: 3 }, { row: 2, col: 3 }, { row: 1, col: 4 }, { row: 0, col: 4 },
  ],
  Z: [
    { row: 0, col: 0 }, { row: 0, col: 2 }, { row: 0, col: 4 }, { row: 1, col: 3 }, { row: 2, col: 2 },
    { row: 3, col: 1 }, { row: 4, col: 0 }, { row: 4, col: 2 }, { row: 4, col: 4 },
  ],
  '1': [
    { row: 1, col: 1 }, { row: 0, col: 2 }, { row: 1, col: 2 }, { row: 2, col: 2 }, { row: 3, col: 2 },
    { row: 4, col: 1 }, { row: 4, col: 2 }, { row: 4, col: 3 },
  ],
  '2': [
    { row: 1, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 3 }, { row: 1, col: 4 }, { row: 2, col: 3 },
    { row: 3, col: 1 }, { row: 4, col: 0 }, { row: 4, col: 2 }, { row: 4, col: 4 },
  ],
  '3': [
    { row: 0, col: 1 }, { row: 0, col: 3 }, { row: 1, col: 4 }, { row: 2, col: 2 }, { row: 2, col: 3 },
    { row: 3, col: 4 }, { row: 4, col: 3 }, { row: 4, col: 1 },
  ],
  '5': [
    { row: 0, col: 4 }, { row: 0, col: 2 }, { row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 },
    { row: 2, col: 2 }, { row: 2, col: 3 }, { row: 3, col: 4 }, { row: 4, col: 3 }, { row: 4, col: 1 },
  ],
  '8': [
    { row: 0, col: 1 }, { row: 0, col: 3 }, { row: 1, col: 0 }, { row: 1, col: 4 }, { row: 2, col: 2 },
    { row: 3, col: 0 }, { row: 3, col: 4 }, { row: 4, col: 1 }, { row: 4, col: 3 },
  ],
  '9': [
    { row: 0, col: 1 }, { row: 0, col: 3 }, { row: 1, col: 0 }, { row: 1, col: 4 }, { row: 2, col: 2 },
    { row: 2, col: 4 }, { row: 3, col: 4 }, { row: 4, col: 3 }, { row: 4, col: 1 },
  ],
};

export function cellsToSituationPoints(cells: GridCell[]): { x: number; y: number }[] {
  return cells.slice(0, MAX_ARDUINO_LEDS).map((c) => ({
    x: 18 + c.col * 16,
    y: 18 + c.row * 16,
  }));
}

export const CustomSituationBuilder: React.FC<CustomSituationBuilderProps> = ({
  customTitle,
  onTitleChange,
  cells,
  onCellsChange,
}) => {
  const [limitWarning, setLimitWarning] = useState(false);

  const toggleCell = (row: number, col: number) => {
    const existingIdx = cells.findIndex((c) => c.row === row && c.col === col);
    if (existingIdx !== -1) {
      if (cells.length <= 1) {
        return; // Keep at least 1 LED active in the circuit
      }
      setLimitWarning(false);
      onCellsChange(cells.filter((_, i) => i !== existingIdx));
      return;
    }

    if (cells.length >= MAX_ARDUINO_LEDS) {
      setLimitWarning(true);
      return;
    }

    setLimitWarning(false);
    onCellsChange([...cells, { row, col }]);
  };

  const applyPreset = (label: string, presetCells: GridCell[]) => {
    setLimitWarning(false);
    onTitleChange(label);
    onCellsChange(presetCells.slice(0, MAX_ARDUINO_LEDS));
  };

  const handleQuickChar = (charKey: string) => {
    const mapped = CHAR_MAP_5X5[charKey];
    if (!mapped) return;
    setLimitWarning(false);
    onTitleChange(`Símbolo "${charKey}"`);
    onCellsChange(mapped.slice(0, MAX_ARDUINO_LEDS));
  };

  return (
    <div className="p-4 bg-violet-50/40 border border-violet-200 rounded-xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Grid className="w-4 h-4 text-violet-700" />
            Criar Outro Tema / Montagem Personalizada
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Desenhe uma figura, letra ou mensagem clicando na grelha 5×5 (máximo de 12 LEDs) ou escolha um modelo rápido.
          </p>
        </div>

        <span className="text-xs font-mono font-semibold text-violet-800 bg-white border border-violet-200 px-3 py-1 rounded-lg tabular-nums">
          {cells.length} / {MAX_ARDUINO_LEDS} LEDs
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 5x5 Interactive Grid */}
        <div className="lg:col-span-5 flex flex-col items-center p-4 bg-white border border-slate-200 rounded-xl space-y-3">
          <div className="text-xs font-medium text-slate-700">
            Clique nos pontos para definir a ordem dos LEDs (<span className="font-mono">leds[0]</span>…)
          </div>

          <div
            className="grid grid-cols-5 gap-2"
            role="group"
            aria-label="Grelha 5 por 5 para posicionar até 12 LEDs"
          >
            {Array.from({ length: 5 }, (_, row) =>
              Array.from({ length: 5 }, (_, col) => {
                const idx = cells.findIndex((c) => c.row === row && c.col === col);
                const isActive = idx !== -1;

                return (
                  <button
                    key={`${row}-${col}`}
                    type="button"
                    onClick={() => toggleCell(row, col)}
                    title={isActive ? `Remover LED ${idx + 1}` : 'Adicionar LED'}
                    className={`w-10 h-10 rounded-lg border font-mono text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center tabular-nums ${
                      isActive
                        ? 'bg-violet-600 text-white border-violet-700 shadow-xs'
                        : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-violet-400 hover:bg-violet-50'
                    }`}
                  >
                    {isActive ? idx : '·'}
                  </button>
                );
              })
            )}
          </div>

          <div className="w-full flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500">
              Mínimo: 1 LED · Máximo: 12 LEDs
            </span>
            <button
              type="button"
              onClick={() => {
                setLimitWarning(false);
                onCellsChange([{ row: 2, col: 2 }]);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Limpar
            </button>
          </div>

          {limitWarning && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg w-full text-center">
              Limite máximo de 12 LEDs atingido para proteção do Arduino.
            </p>
          )}
        </div>

        {/* Right: Title Input + Extra Presets + Character Generator */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <label htmlFor="custom-situation-title" className="block text-xs font-semibold text-slate-800">
              Descrição da Montagem / Mensagem
            </label>
            <input
              id="custom-situation-title"
              type="text"
              maxLength={36}
              value={customTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Ex.: Coração, Seta para cima, Letra P, Número 8..."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <p className="text-[11px] text-amber-800 font-medium">
              Aviso: Não deverão ser inseridos dados pessoais (nomes completos, turmas, e-mails, etc.) neste campo.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-600" />
              Modelos Extra (Formas e Mensagens)
            </div>
            <div className="flex flex-wrap gap-2">
              {CUSTOM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.label, preset.cells)}
                  className="px-3 py-1.5 text-xs font-medium bg-violet-50 text-violet-900 border border-violet-200 hover:bg-violet-100 rounded-lg transition-colors cursor-pointer"
                >
                  {preset.label} ({preset.cells.length} LEDs)
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-medium text-slate-700">
                Outras Letras e Números (traçado automático até 12 LEDs):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(CHAR_MAP_5X5).map((charKey) => (
                  <button
                    key={charKey}
                    type="button"
                    onClick={() => handleQuickChar(charKey)}
                    className="w-7 h-7 text-xs font-mono font-semibold bg-slate-50 text-slate-800 border border-slate-200 hover:border-violet-400 hover:bg-violet-50 rounded-md transition-colors cursor-pointer"
                  >
                    {charKey}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
