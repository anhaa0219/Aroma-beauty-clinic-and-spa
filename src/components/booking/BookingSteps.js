const STEPS = ['Үйлчилгээ', 'Өдөр, цаг', 'Баталгаажуулах'];

export default function BookingSteps({ current }) {
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-4 mb-10">
      {STEPS.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-4">
            <span className="flex items-center gap-2">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  state === 'current'
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                    : state === 'done'
                      ? 'bg-primary/15 text-primary'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {state === 'done' ? '✓' : i + 1}
              </span>
              <span className={`hidden sm:inline text-sm font-semibold ${state === 'current' ? 'text-foreground' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </span>
            {i < STEPS.length - 1 && <span className="w-6 sm:w-12 h-px bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}
