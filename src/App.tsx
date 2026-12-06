import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, ShieldCheck } from 'lucide-react';
import {
  CATEGORY_LABELS,
  EffectId,
  LedColorId,
  SITUATIONS,
  SituationCategory,
  SituationDefinition,
  generateArduinoCppCode,
  generateSimulationFrames,
  getSituationLeds,
} from './data/situations';
import { DiagnosticFault, generateExercises } from './data/exercises';
import { CircuitStage } from './components/CircuitStage';
import { MaterialsAndGuide } from './components/MaterialsAndGuide';
import { ExerciseSheet } from './components/ExerciseSheet';
import { LearningReport } from './components/LearningReport';
import {
  CustomSituationBuilder,
  GridCell,
  cellsToSituationPoints,
} from './components/CustomSituationBuilder';

type ActiveSection = 'simulador' | 'materiais' | 'montagem' | 'exercicios' | 'relatorio';
type ThemeFilter = 'todas' | SituationCategory | 'personalizada';

const THEME_BUTTON_STYLES: Record<
  ThemeFilter,
  { active: string; inactive: string }
> = {
  todas: {
    active: 'bg-slate-900 text-white border-slate-900 shadow-xs',
    inactive: 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200/80',
  },
  geometrica: {
    active: 'bg-sky-600 text-white border-sky-700 shadow-xs',
    inactive: 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100',
  },
  inicial: {
    active: 'bg-emerald-600 text-white border-emerald-700 shadow-xs',
    inactive: 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100',
  },
  cruz_x: {
    active: 'bg-amber-600 text-white border-amber-700 shadow-xs',
    inactive: 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100',
  },
  crucifixo: {
    active: 'bg-indigo-600 text-white border-indigo-700 shadow-xs',
    inactive: 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100',
  },
  sinaletica: {
    active: 'bg-rose-600 text-white border-rose-700 shadow-xs',
    inactive: 'bg-rose-50 text-rose-900 border-rose-300 hover:bg-rose-100',
  },
  idolo: {
    active: 'bg-teal-600 text-white border-teal-700 shadow-xs',
    inactive: 'bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100',
  },
  personalizada: {
    active: 'bg-violet-600 text-white border-violet-700 shadow-xs',
    inactive: 'bg-violet-50 text-violet-900 border-violet-300 hover:bg-violet-100',
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('simulador');
  const [selectedCategory, setSelectedCategory] = useState<ThemeFilter>('todas');
  const [situationId, setSituationId] = useState<string>('triangulo');
  const [customTitle, setCustomTitle] = useState<string>('Coração');
  const [customCells, setCustomCells] = useState<GridCell[]>([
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
  ]);
  const [effect, setEffect] = useState<EffectId>('sequencial');
  const [ledColor, setLedColor] = useState<LedColorId>('vermelho');
  const [delayMs, setDelayMs] = useState<number>(300);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [frameIdx, setFrameIdx] = useState<number>(0);

  // Diagnostic, assembly & evaluation state (session-only, zero personal data stored)
  const [activeFaultId, setActiveFaultId] = useState<DiagnosticFault['id']>('none');
  const [resolvedFaults, setResolvedFaults] = useState<Record<string, boolean>>({});
  const [circuitTested, setCircuitTested] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [exercisesSubmitted, setExercisesSubmitted] = useState<boolean>(false);

  const situation: SituationDefinition = useMemo(() => {
    if (selectedCategory === 'personalizada') {
      const cleanName = customTitle.trim() || 'Montagem Personalizada';
      const pts = cellsToSituationPoints(customCells);
      return {
        id: 'personalizada',
        category: 'sinaletica',
        categoryLabel: 'Outro Tema / Montagem',
        name: cleanName,
        shortLabel: cleanName,
        description: `Montagem personalizada "${cleanName}" criada pelo aluno com ${pts.length} LEDs na grelha.`,
        learningNote: 'A ordem dos LEDs na grelha define a sequência do Array em C++.',
        points: pts,
      };
    }
    return SITUATIONS.find((s) => s.id === situationId) ?? SITUATIONS[0];
  }, [selectedCategory, customTitle, customCells, situationId]);

  const leds = useMemo(() => getSituationLeds(situation), [situation]);

  const frames = useMemo(
    () => generateSimulationFrames(leds.length, effect),
    [leds.length, effect]
  );

  const currentFrame = frames[frameIdx % frames.length] ?? frames[0];

  const questions = useMemo(
    () => generateExercises(situation, leds.length, effect),
    [situation, leds.length, effect]
  );

  const filteredSituations = useMemo(() => {
    if (selectedCategory === 'todas') return SITUATIONS;
    if (selectedCategory === 'personalizada') return [];
    return SITUATIONS.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  // Simulation loop timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, delayMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, delayMs, frames.length]);

  const handleSelectSituation = (id: string) => {
    setSituationId(id);
    setFrameIdx(0);
    setAnswers({});
    setExercisesSubmitted(false);
  };

  const handleSelectEffect = (nextEffect: EffectId) => {
    setEffect(nextEffect);
    setFrameIdx(0);
  };

  const handleDownloadPrimaryIno = () => {
    const code = generateArduinoCppCode(situation, effect, delayMs);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projeto_arduino_${situation.id}.ino`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'simulador', label: 'Simulador' },
    { id: 'materiais', label: 'Materiais' },
    { id: 'montagem', label: 'Guião' },
    { id: 'exercicios', label: 'Exercícios - Montagem Realizada' },
    { id: 'relatorio', label: 'Relatório' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-clip">
      {/* High-Contrast 3-Zone Top Bar (proportionally balanced across all viewports) */}
      <header className="bg-slate-900 text-white border-b border-slate-800 xl:sticky xl:top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-6 gap-y-2.5">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('simulador')}
            className="order-1 text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Projeto Final Arduino
          </button>

          {/* Zone 2: 5 single-line high-contrast tactile relief nav buttons */}
          <nav
            className="order-3 xl:order-2 w-full xl:w-auto min-w-0 pt-2.5 xl:pt-0 border-t border-slate-800 xl:border-t-0 flex flex-wrap xl:flex-nowrap items-center xl:justify-center gap-2 text-xs font-semibold py-1"
            aria-label="Navegação principal"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`px-3 sm:px-3.5 py-2 rounded-lg border border-b-[3px] transition-[transform,background-color,border-color,box-shadow] duration-150 whitespace-nowrap shrink-0 cursor-pointer active:translate-y-0.5 ${
                    isActive
                      ? 'bg-white text-slate-950 border-slate-200 border-b-sky-500 font-bold shadow-[inset_0_1px_0_rgba(255,255,255,1),0_4px_10px_rgba(0,0,0,0.45)]'
                      : 'bg-gradient-to-b from-slate-700 to-slate-800 text-white border-slate-600 border-b-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_3px_6px_rgba(0,0,0,0.4)] hover:from-slate-600 hover:to-slate-700 hover:border-slate-500 hover:-translate-y-0.5'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="order-2 xl:order-3 flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadPrimaryIno}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-400 hover:to-sky-500 border border-sky-400 border-b-[3px] border-b-sky-800 rounded-lg transition-[transform,background-color,box-shadow] duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_3px_6px_rgba(0,0,0,0.4)] active:translate-y-0.5"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar .ino
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {/* Workspace Heading & Transparent AI / Privacy Notice */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6 pb-5 border-b border-slate-200 no-print">
          <div className="space-y-1.5 lg:flex-1 min-w-0">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
              Projeto Final, programando com Arduino.
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              10.º Ano · Curso Profissional de Informática · Eletrónica · Limite máximo de 12 LEDs · Programação C++ com ciclos{' '}
              <code className="font-mono text-slate-800">for</code> e <code className="font-mono text-slate-800">Arrays</code>
            </p>
          </div>

          <div className="flex items-start gap-2.5 px-4 py-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-slate-800 lg:w-[430px] shrink-0">
            <ShieldCheck className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
            <span className="leading-relaxed">
              <strong>Aviso de Transparência e Privacidade:</strong> As imagens foram processadas por inteligência artificial (a lógica do circuito corre diretamente no Arduino). <strong>Não deverão ser inseridos quaisquer dados pessoais durante a utilização da app.</strong>
            </span>
          </div>
        </section>

        {/* Step 1: Situation Selector Bar */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 no-print">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              1. Escolher a Situação a Simular
            </h2>
            <p className="text-xs text-slate-600">
              {situation.description} <span className="text-slate-500">({situation.learningNote})</span>
            </p>
          </div>

          {/* Prominent Colored Theme Filter Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('todas')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'todas'
                  ? THEME_BUTTON_STYLES.todas.active
                  : THEME_BUTTON_STYLES.todas.inactive
              }`}
            >
              Todas
            </button>
            {(Object.keys(CATEGORY_LABELS) as SituationCategory[]).map((cat) => {
              const isSelected = selectedCategory === cat;
              const style = THEME_BUTTON_STYLES[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    const firstInCat = SITUATIONS.find((s) => s.category === cat);
                    if (firstInCat) {
                      handleSelectSituation(firstInCat.id);
                    }
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? style.active : style.inactive
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('personalizada');
                setFrameIdx(0);
                setAnswers({});
                setExercisesSubmitted(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'personalizada'
                  ? THEME_BUTTON_STYLES.personalizada.active
                  : THEME_BUTTON_STYLES.personalizada.inactive
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Outro Tema / Montagem
            </button>
          </div>

          {/* Situation Buttons Grid or Custom Builder */}
          {selectedCategory === 'personalizada' ? (
            <CustomSituationBuilder
              customTitle={customTitle}
              onTitleChange={setCustomTitle}
              cells={customCells}
              onCellsChange={(nextCells) => {
                setCustomCells(nextCells);
                setFrameIdx(0);
                setAnswers({});
                setExercisesSubmitted(false);
              }}
            />
          ) : (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              {filteredSituations.map((item) => {
                const isSelected = item.id === situation.id;
                const count = Math.min(item.points.length, 12);
                const catStyle = THEME_BUTTON_STYLES[item.category];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSituation(item.id)}
                    className={`px-3 py-2 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? `${catStyle.active} font-semibold`
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-white'
                    }`}
                  >
                    <span>{item.shortLabel}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isSelected ? 'text-white/85' : 'text-slate-400'
                      }`}
                    >
                      {count} LEDs
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Active Workspace Section */}
        {activeSection === 'simulador' && (
          <CircuitStage
            situation={situation}
            leds={leds}
            effect={effect}
            onEffectChange={handleSelectEffect}
            ledColor={ledColor}
            onLedColorChange={setLedColor}
            delayMs={delayMs}
            onDelayChange={setDelayMs}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onStep={() => {
              setIsPlaying(false);
              setFrameIdx((prev) => (prev + 1) % frames.length);
            }}
            onReset={() => {
              setIsPlaying(false);
              setFrameIdx(0);
            }}
            currentFrame={currentFrame}
            activeFaultId={activeFaultId}
            onSelectFault={(id) => {
              setActiveFaultId(id);
              if (id !== 'none') {
                setIsPlaying(true);
              }
            }}
            resolvedFaults={resolvedFaults}
            onResolveFault={(faultId) =>
              setResolvedFaults((prev) => ({ ...prev, [faultId]: true }))
            }
            circuitTested={circuitTested}
            onMarkCircuitTested={() => setCircuitTested((v) => !v)}
            onOpenGuide={() => setActiveSection('montagem')}
          />
        )}

        {activeSection === 'materiais' && (
          <MaterialsAndGuide
            mode="materials"
            situation={situation}
            leds={leds}
            ledColor={ledColor}
            completedSteps={completedSteps}
            onToggleStep={(stepId) =>
              setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
            }
          />
        )}

        {activeSection === 'montagem' && (
          <MaterialsAndGuide
            mode="guide"
            situation={situation}
            leds={leds}
            ledColor={ledColor}
            completedSteps={completedSteps}
            onToggleStep={(stepId) =>
              setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
            }
          />
        )}

        {activeSection === 'exercicios' && (
          <ExerciseSheet
            situation={situation}
            ledCount={leds.length}
            questions={questions}
            answers={answers}
            submitted={exercisesSubmitted}
            onSelectAnswer={(qId, optIdx) =>
              setAnswers((prev) => ({ ...prev, [qId]: optIdx }))
            }
            onSubmit={() => setExercisesSubmitted(true)}
            onReset={() => {
              setAnswers({});
              setExercisesSubmitted(false);
            }}
            onGoToReport={() => setActiveSection('relatorio')}
          />
        )}

        {activeSection === 'relatorio' && (
          <LearningReport
            situation={situation}
            ledCount={leds.length}
            effect={effect}
            ledColor={ledColor}
            completedSteps={completedSteps}
            resolvedFaults={resolvedFaults}
            circuitTested={circuitTested}
            questions={questions}
            answers={answers}
            exercisesSubmitted={exercisesSubmitted}
            onGoToExercises={() => setActiveSection('exercicios')}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>Projeto Final, programando com Arduino · Eletrónica 10.º Ano</span>
          <span>Imagens processadas por inteligência artificial · Não insira dados pessoais na app</span>
        </div>
      </footer>
    </div>
  );
}
