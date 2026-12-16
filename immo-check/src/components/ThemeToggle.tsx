"use client";
export function ThemeToggle() {
  return (
    <button
      className="btn px-2 py-1 text-xs"
      aria-label="Hell/Dunkel umschalten"
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark");
        localStorage.setItem("theme", dark ? "dark" : "light");
      }}
    >
      ◐ Hell/Dunkel
    </button>
  );
}
