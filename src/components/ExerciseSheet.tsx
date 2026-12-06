import React from 'react';
import { ClipboardCheck, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { ExerciseQuestion } from '../data/exercises';
import { SituationDefinition } from '../data/situations';

interface ExerciseSheetProps {
  situation: SituationDefinition;
  ledCount: number;
  questions: ExerciseQuestion[];
  answers: Record<string, number>;
  submitted: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
  onGoToReport: () => void;
}

export const ExerciseSheet: React.FC<ExerciseSheetProps> = ({
  situation,
  ledCount,
  questions,
  answers,
  submitted,
  onSelectAnswer,
  onSubmit,
  onReset,
  onGoToReport,
}) => {
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-sky-600" />
            Folha de Exercícios — {situation.name} ({ledCount} LEDs)
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Gerada automaticamente com base no seu circuito atual · Cobre ciclos <code className="font-mono">for</code>,{' '}
            <code className="font-mono">Arrays</code> e Eletrónica básica.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            Respondidas: {answeredCount}/{questions.length}
          </span>
          {submitted && (
            <span className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 tabular-nums">
              Resultado: {correctCount}/{questions.length} ({Math.round((correctCount / questions.length) * 100)}%)
            </span>
          )}
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctIndex;

          return (
            <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-sky-700">
                  Questão {qIdx + 1} · {q.areaLabel}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Correta
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> A rever
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm font-medium text-slate-900 leading-relaxed">{q.prompt}</p>

              {q.codeSnippet && (
                <pre className="p-3 bg-slate-900 text-sky-100 rounded-lg text-xs font-mono overflow-x-auto">
                  {q.codeSnippet}
                </pre>
              )}

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let style =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-white';

                  if (!submitted && isChosen) {
                    style = 'bg-sky-50 border-sky-500 text-sky-950 font-medium';
                  } else if (submitted) {
                    if (isRightOption) {
                      style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium';
                    } else if (isChosen && !isRightOption) {
                      style = 'bg-red-50 border-red-300 text-red-900';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => onSelectAnswer(q.id, optIdx)}
                      className={`w-full text-left px-4 py-3 text-xs sm:text-sm rounded-lg border transition-colors flex items-center gap-3 ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span className="font-mono text-xs text-slate-500 shrink-0">
                        {String.fromCharCode(65 + optIdx)})
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Explicação do Professor:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Limpar Respostas
        </button>

        <div className="flex items-center gap-3">
          {!submitted ? (
            <button
              type="button"
              disabled={answeredCount < questions.length}
              onClick={onSubmit}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              Corrigir Folha de Exercícios
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToReport}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
            >
              Ver Relatório Final de Aprendizagem
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
