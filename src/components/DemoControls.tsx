"use client";

import React, { useState } from "react";
import { useAppState } from "@/lib/appState";

export function DemoControls() {
  const {
    state,
    moveToNextDay,
    startNewWeek,
    addStudentToDrop,
    toggleDropClosed,
    resetDemo,
  } = useAppState();

  const [selectedDropId, setSelectedDropId] = useState<string>("drop-2030");
  const [expanded, setExpanded] = useState<boolean>(true);

  const selectedDrop =
    state.drops.find((d) => d.id === selectedDropId) ?? state.drops[0];

  return (
    <section
      aria-label="Demo controls"
      className="mx-4 mb-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-neutral-800">Demo controls</p>
          <span className="text-[11px] tabular-nums text-neutral-500">
            Week {state.currentWeek}, Day {state.currentDay}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="rounded-md border border-neutral-300 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
        >
          {expanded ? "Hide" : "Show"}
        </button>
      </div>

      {expanded && (
        <div className="mt-2.5 space-y-2">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={moveToNextDay}
              className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Move to next day
            </button>
            <button
              type="button"
              onClick={startNewWeek}
              className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Start new week
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Reset demo data
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white p-1.5">
            <select
              id="demo-drop-select"
              aria-label={`Drop slot (${selectedDrop.studentsJoined} joined · ${
                selectedDrop.isClosed ? "Closed" : "Open"
              })`}
              value={selectedDrop.id}
              onChange={(e) => setSelectedDropId(e.target.value)}
              className="min-w-0 flex-1 rounded bg-white px-1.5 py-1 text-[11px] font-medium text-neutral-800"
            >
              {state.drops.map((drop) => (
                <option key={drop.id} value={drop.id}>
                  {drop.time} ({drop.studentsJoined} joined
                  {drop.isClosed ? ", closed" : ""})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={selectedDrop.isClosed}
              onClick={() => addStudentToDrop(selectedDrop.id)}
              className="shrink-0 rounded-md border border-neutral-300 bg-white px-2 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              +1 student
            </button>
            <button
              type="button"
              onClick={() => toggleDropClosed(selectedDrop.id)}
              className="shrink-0 rounded-md border border-neutral-300 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
            >
              {selectedDrop.isClosed ? "Reopen" : "Close"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
