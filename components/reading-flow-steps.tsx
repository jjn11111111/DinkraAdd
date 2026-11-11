"use client";

type Step = "spread" | "draw" | "reveal";

interface ReadingFlowStepsProps {
  active: Step;
}

const STEPS: { id: Step; label: string }[] = [
  { id: "spread", label: "Choose spread" },
  { id: "draw", label: "Draw" },
  { id: "reveal", label: "Reveal" },
];

export function ReadingFlowSteps({ active }: ReadingFlowStepsProps) {
  const activeIndex = STEPS.findIndex((s) => s.id === active);

  return (
    <nav
      aria-label="Reading steps"
      className="flex flex-wrap justify-center gap-2 mb-6"
    >
      {STEPS.map((step, i) => {
        const done = i < activeIndex;
        const current = step.id === active;
        return (
          <span
            key={step.id}
            className={`px-3 py-1 rounded-full text-xs font-serif border ${
              current
                ? "border-primary text-primary bg-primary/10"
                : done
                  ? "border-border text-muted-foreground"
                  : "border-border/60 text-muted-foreground/70"
            }`}
          >
            {i + 1}. {step.label}
          </span>
        );
      })}
    </nav>
  );
}
