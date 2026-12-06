import React from 'react';
import { FileText, Printer, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { CompetencyArea, DIAGNOSTIC_FAULTS, ExerciseQuestion } from '../data/exercises';
import { EFFECTS, EffectId, LED_COLORS, LedColorId, SituationDefinition } from '../data/situations';

interface LearningReportProps {
  situation: SituationDefinition;
  ledCount: number;
  effect: EffectId;
  ledColor: LedColorId;
  completedSteps: Record<string, boolean>;
  resolvedFaults: Record<string, boolean>;
  circuitTested: boolean;
  questions: ExerciseQuestion[];
  answers: Record<string, number>;
  exercisesSubmitted: boolean;
  onGoToExercises: () => void;
}

export const LearningReport: React.FC<LearningReportProps> = ({
  situation,
  ledCount,
  effect,
  ledColor,
  completedSteps,
  resolvedFaults,
  circuitTested,
  questions,
  answers,
  exercisesSubmitted,
  onGoToExercises,
}) => {
  const effectObj = EFFECTS.find((e) => e.id === effect) ?? EFFECTS[0];
  const colorObj = LED_COLORS[ledColor];

  const stepsDone = Object.values(completedSteps).filter(Boolean).length;
  const totalSteps = 6;
  const faultsDone = Object.values(resolvedFaults).filter(Boolean).length;
  const totalFaults = DIAGNOSTIC_FAULTS.length;

  const getAreaStats = (area: CompetencyArea) => {
    const areaQs = questions.filter((q) => q.area === area);
    const correct = areaQs.filter((q) => answers[q.id] === q.correctIndex).length;
    return {
      total: areaQs.length,
      correct,
      pct: areaQs.length > 0 ? Math.round((correct / areaQs.length) * 100) : 0,
    };
  };

  const forStats = getAreaStats('for');
  const arrayStats = getAreaStats('array');
  const circuitoStats = getAreaStats('circuito');

  const totalCorrect = forStats.correct + arrayStats.correct + circuitoStats.correct;
  const totalQuestions = questions.length;
  const overallQuizPct = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const generateQualitativeSummary = (): string => {
    const parts: string[] = [];

    if (circuitTested && stepsDone >= 4) {
      parts.push(
        `Na componente prática, o circuito "${situation.name}" (${ledCount} LEDs, efeito ${effectObj.name}) foi montado e validado respeitando o limite de segurança de 12 LEDs.`
      );
    } else {
      parts.push(
        `Na componente prática, recomenda-se concluir as etapas do guia de montagem (${stepsDone}/${totalSteps}) e confirmar o teste do circuito no simulador.`
      );
    }

    if (faultsDone === totalFaults) {
      parts.push(
        'Na depuração de avarias, foram identificados e corrigidos com sucesso todos os erros simulados de polaridade, massa comum (GND) e limites de ciclo.'
      );
    } else {
      parts.push(
        `Na depuração de avarias, foram resolvidos ${faultsDone} de ${totalFaults} cenários de erro; praticar os restantes reforça a autonomia na bancada.`
      );
    }

    if (!exercisesSubmitted) {
      parts.push(
        'A folha de exercícios ainda não foi submetida para correção automática. Responda às questões para concluir a avaliação das competências em C++.'
      );
    } else if (overallQuizPct >= 80) {
      parts.push(
        `Na avaliação teórica (${totalCorrect}/${totalQuestions}, ${overallQuizPct}%), demonstra domínio sólido da estrutura cíclica "for", da indexação em Arrays e da proteção elétrica com resistências de 220 Ω.`
      );
    } else if (overallQuizPct >= 50) {
      parts.push(
        `Na avaliação teórica (${totalCorrect}/${totalQuestions}, ${overallQuizPct}%), evidencia progressão positiva. Sugere-se rever a relação entre o índice 0 do Array e a condição estrita i < totalLeds.`
      );
    } else {
      parts.push(
        `Na avaliação teórica (${totalCorrect}/${totalQuestions}, ${overallQuizPct}%), necessita de consolidação adicional nos conceitos de ciclo "for" e Arrays antes da montagem final.`
      );
    }

    return parts.join(' ');
  };

  const summaryText = generateQualitativeSummary();

  const handleDownloadTxt = () => {
    const content = `RELATÓRIO DE EVOLUÇÃO DAS APRENDIZAGENS
Projeto Final, programando com Arduino.
Disciplina: Eletrónica · 10.º Ano (Curso Profissional de Informática)
====================================================================

1. DADOS DO PROJETO (SEM DADOS PESSOAIS DO ALUNO)
- Situação simulada: ${situation.name}
- Número de LEDs: ${ledCount} / 12 (Pinos D2 a D${2 + ledCount - 1})
- Cor dos LEDs: ${colorObj.name}
- Efeito programado: ${effectObj.name}

2. PROGRESSO PRÁTICO E TESTES
- Etapas de montagem concluídas: ${stepsDone} / ${totalSteps}
- Circuito testado e validado: ${circuitTested ? 'Sim' : 'Pendente'}
- Erros de diagnóstico corrigidos: ${faultsDone} / ${totalFaults}

3. AVALIAÇÃO AUTOMÁTICA DE COMPETÊNCIAS (C++ E ELETRÓNICA)
- Folha de exercícios submetida: ${exercisesSubmitted ? 'Sim' : 'Não'}
- Estrutura cíclica "for": ${exercisesSubmitted ? `${forStats.correct}/${forStats.total} (${forStats.pct}%)` : 'Pendente'}
- Estrutura de dados Array: ${exercisesSubmitted ? `${arrayStats.correct}/${arrayStats.total} (${arrayStats.pct}%)` : 'Pendente'}
- Funcionamento do circuito: ${exercisesSubmitted ? `${circuitoStats.correct}/${circuitoStats.total} (${circuitoStats.pct}%)` : 'Pendente'}
- Total global: ${exercisesSubmitted ? `${totalCorrect}/${totalQuestions} (${overallQuizPct}%)` : 'Pendente'}

4. SÍNTESE PEDAGÓGICA
${summaryText}

5. NOTA ÉTICA E TRANSPARÊNCIA
- Não deverão ser inseridos quaisquer dados pessoais durante a utilização da aplicação; a app não solicita nem armazena dados pessoais dos alunos.
- As imagens e representações visuais foram processadas por inteligência artificial; a lógica do projeto é executada diretamente no Arduino.
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_arduino_${situation.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6 print-only-clean">
        {/* Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-600" />
              Relatório Final de Evolução das Aprendizagens
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Projeto Final, programando com Arduino · 10.º Ano · Disciplina de Eletrónica · Registo Anónimo
            </p>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar (.txt)
            </button>
          </div>
        </div>

        {/* Configuration Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Situação Escolhida</div>
            <div className="text-sm font-semibold text-slate-900 mt-1">{situation.shortLabel}</div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Hardware (Limite 12)</div>
            <div className="text-sm font-semibold text-slate-900 font-mono mt-1 tabular-nums">
              {ledCount} LEDs · D2–D{2 + ledCount - 1}
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Efeito Programado</div>
            <div className="text-sm font-semibold text-slate-900 mt-1 truncate">{effectObj.name}</div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Validação Prática</div>
            <div className="text-sm font-semibold text-slate-900 font-mono mt-1 tabular-nums">
              {stepsDone}/{totalSteps} passos · {faultsDone}/{totalFaults} avarias
            </div>
          </div>
        </div>

        {/* Competency Progress Bars */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Evolução por Objetivo de Aprendizagem
            </h3>
            {!exercisesSubmitted && (
              <button
                type="button"
                onClick={onGoToExercises}
                className="text-xs font-medium text-sky-700 hover:underline no-print cursor-pointer"
              >
                Responder à folha de exercícios →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Ciclo de Controlo "for"', stats: forStats },
              { label: 'Estrutura de Dados Array', stats: arrayStats },
              { label: 'Circuito e Eletrónica', stats: circuitoStats },
            ].map((item) => (
              <div key={item.label} className="p-4 border border-slate-200 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{item.label}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {exercisesSubmitted ? `${item.stats.correct}/${item.stats.total} (${item.stats.pct}%)` : 'Pendente'}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all duration-300"
                    style={{ width: exercisesSubmitted ? `${item.stats.pct}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Qualitative Teacher Summary */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Síntese Sucinta da Evolução das Aprendizagens
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{summaryText}</p>
        </div>

        {/* Ethical Clauses Footer inside Report */}
        <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-lg flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-sky-700 mt-0.5 shrink-0" />
          <div className="text-xs text-slate-700 space-y-1">
            <p>
              <strong>Privacidade e Dados Pessoais:</strong> Não deverão ser inseridos quaisquer dados pessoais durante a utilização da aplicação. Esta app não solicita, não recolhe nem armazena dados pessoais dos alunos.
            </p>
            <p>
              <strong>Transparência sobre Inteligência Artificial:</strong> As imagens foram processadas por inteligência artificial. Toda a lógica do circuito, código C++, exercícios e avaliação é determinística e executada diretamente no Arduino.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
