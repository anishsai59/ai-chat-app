import { BookOpen, Code2, Lightbulb, PenLine } from "lucide-react";

const SUGGESTIONS = [
  {
    id: "coding",
    category: "Coding",
    title: "Refactor a React hook",
    prompt: "Explain best practices for custom React hooks and show a clean example for debouncing search input.",
    icon: Code2,
  },
  {
    id: "learning",
    category: "Learning",
    title: "Understand async & await",
    prompt: "Explain how JavaScript event loop, Promises, and async/await work together using a simple real-world analogy.",
    icon: BookOpen,
  },
  {
    id: "writing",
    category: "Writing",
    title: "Draft a clear project update",
    prompt: "Help me write a concise, professional weekly engineering status update highlighting completed work, blockers, and next steps.",
    icon: PenLine,
  },
  {
    id: "problem-solving",
    category: "Problem solving",
    title: "Design a scalable API",
    prompt: "Help me plan the database schema, pagination, and error handling strategy for a multi-user task management REST API.",
    icon: Lightbulb,
  },
];

export default function PromptSuggestions({ onSelect, disabled = false }) {
  return (
    <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
      {SUGGESTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item.prompt)}
            className="group flex flex-col items-start gap-2 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-(--border-default) hover:bg-(--bg-surface-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand) disabled:pointer-events-none disabled:opacity-50"
          >
            <div className="flex w-full items-center gap-2 text-xs font-medium text-(--text-muted)">
              <Icon className="h-4 w-4 text-(--text-secondary) transition-colors group-hover:text-(--text-primary)" />
              <span>{item.category}</span>
            </div>
            <p className="text-sm font-medium text-(--text-primary)">
              {item.title}
            </p>
            <p className="line-clamp-2 text-xs leading-relaxed text-(--text-secondary)">
              {item.prompt}
            </p>
          </button>
        );
      })}
    </div>
  );
}
