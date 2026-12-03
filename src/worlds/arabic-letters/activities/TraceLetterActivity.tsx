import React, { useRef, useState } from 'react';
import { CheckCircle2, Eraser, Lightbulb } from 'lucide-react';
import { ArabicActivityProps, ArabicTraceRound, TracePoint } from '../types';

const CANVAS_SIZE = 340;

interface CanvasPoint {
  x: number;
  y: number;
}

export const TraceLetterActivity: React.FC<ArabicActivityProps> = ({
  plan,
  roundIndex,
  hintLevel,
  disabled,
  onAnswer,
}) => {
  const round = plan.rounds[roundIndex] as ArabicTraceRound;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const completedRef = useRef(false);
  const nextPointRef = useRef(0);
  const lastPointRef = useRef<CanvasPoint | null>(null);
  const [nextPoint, setNextPoint] = useState(0);
  const [localMessage, setLocalMessage] = useState('ابدأ من النقطة رقم 1.');

  const getCanvasPoint = (event: React.PointerEvent<HTMLCanvasElement>): CanvasPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const drawSegment = (from: CanvasPoint, to: CanvasPoint) => {
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    const context = canvas?.getContext('2d');
    if (!canvas || !rect || !context) return;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    context.strokeStyle = '#0f766e';
    context.lineWidth = 18;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(from.x * scaleX, from.y * scaleY);
    context.lineTo(to.x * scaleX, to.y * scaleY);
    context.stroke();
  };

  const advanceReachedPoints = (position: CanvasPoint): boolean => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / CANVAS_SIZE;
    let candidate = nextPointRef.current;

    while (candidate < round.trace.points.length) {
      const target: TracePoint = round.trace.points[candidate];
      const targetX = target.x * rect.width;
      const targetY = target.y * rect.height;
      const distance = Math.hypot(position.x - targetX, position.y - targetY);
      if (distance > round.tolerancePx * scale) break;
      candidate += 1;
    }

    if (candidate !== nextPointRef.current) {
      nextPointRef.current = candidate;
      setNextPoint(candidate);
    }
    return candidate >= round.trace.points.length;
  };

  const resetDrawing = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    drawingRef.current = false;
    completedRef.current = false;
    nextPointRef.current = 0;
    lastPointRef.current = null;
    setNextPoint(0);
    setLocalMessage('ابدأ من النقطة رقم 1.');
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || completedRef.current) return;
    event.preventDefault();
    const position = getCanvasPoint(event);
    if (nextPointRef.current === 0) {
      const rect = event.currentTarget.getBoundingClientRect();
      const first = round.trace.points[0];
      const tolerance = round.tolerancePx * (rect.width / CANVAS_SIZE);
      const distance = Math.hypot(
        position.x - first.x * rect.width,
        position.y - first.y * rect.height
      );
      if (distance > tolerance) {
        setLocalMessage('ابدأ بالضغط داخل الدائرة رقم 1.');
        return;
      }
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    lastPointRef.current = position;
    advanceReachedPoints(position);
    drawSegment(position, { x: position.x + 0.01, y: position.y + 0.01 });
    setLocalMessage('استمر فوق النقاط بالترتيب.');
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || disabled || completedRef.current) return;
    event.preventDefault();
    const position = getCanvasPoint(event);
    if (lastPointRef.current) drawSegment(lastPointRef.current, position);
    lastPointRef.current = position;
    advanceReachedPoints(position);
  };

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || completedRef.current) return;
    const position = getCanvasPoint(event);
    if (lastPointRef.current) drawSegment(lastPointRef.current, position);
    const completed = advanceReachedPoints(position);
    drawingRef.current = false;
    lastPointRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (completed) {
      completedRef.current = true;
      setLocalMessage('أحسنت! أكملت مسار الحرف.');
      void onAnswer(true, hintLevel);
    } else {
      setLocalMessage(`أكمل حتى النقطة ${round.trace.points.length}. يمكنك المتابعة من النقطة ${nextPointRef.current + 1}.`);
    }
  };

  const guidePoints = round.trace.points
    .map((point) => `${point.x * 100},${point.y * 100}`)
    .join(' ');

  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-b from-sky-50 to-teal-50">
        <div
          aria-hidden="true"
          dir="rtl"
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[230px] font-extrabold leading-none text-teal-900/15"
        >
          {round.trace.symbol}
        </div>

        {hintLevel > 0 && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polyline
              points={guidePoints}
              fill="none"
              stroke="#f59e0b"
              strokeDasharray="3 3"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          data-testid="arabic-trace-canvas"
          aria-label={`لوحة تتبع حرف ${round.trace.nameAr}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="absolute inset-0 h-full w-full touch-none"
        />

        <div className="pointer-events-none absolute inset-0">
          {round.trace.points.map((point, index) => {
            const completed = index < nextPoint;
            const isNext = index === nextPoint;
            return (
              <span
                key={`${round.trace.id}-${index}`}
                data-testid={`arabic-trace-point-${index}`}
                className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-sm transition-colors ${
                  completed
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : isNext
                      ? 'border-amber-500 bg-amber-100 text-amber-950 ring-4 ring-amber-200/70'
                      : 'border-slate-400 bg-white/90 text-slate-600'
                }`}
                style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
              >
                {index + 1}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
        <span data-testid="arabic-trace-progress" className="text-sm font-bold text-slate-700">
          النقاط المكتملة: {nextPoint} / {round.trace.points.length}
        </span>
        <span className="text-xs font-semibold text-teal-800">{localMessage}</span>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={resetDrawing}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <Eraser className="h-4 w-4" />
          مسح وإعادة
        </button>
        <button
          type="button"
          disabled={disabled || completedRef.current}
          data-testid="arabic-trace-check"
          onClick={() => {
            if (nextPointRef.current < round.trace.points.length) {
              void onAnswer(false, Math.max(1, hintLevel));
              resetDrawing();
            }
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          <CheckCircle2 className="h-4 w-4" />
          تحقق من التتبع
        </button>
      </div>

      {hintLevel > 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>التلميح: ظهر خط متقطع يربط النقاط. اتبعه ببطء من رقم 1.</span>
        </div>
      )}
    </div>
  );
};
