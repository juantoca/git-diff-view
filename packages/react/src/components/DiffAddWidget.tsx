import { addWidgetBGName, addWidgetColorName, diffFontSizeName } from "@git-diff-view/utils";
import { useCallback, useRef, useEffect } from "react";
import * as React from "react";

import { SplitSide } from "./DiffView";

import type { DiffFile } from "@git-diff-view/core";

export const DiffSplitAddWidget = ({
  side,
  className,
  lineNumber,
  onWidgetClick,
  onOpenAddWidget,
}: {
  index: number;
  lineNumber: number;
  diffFile: DiffFile;
  side: SplitSide;
  className?: string;
  onWidgetClick?: (lineNumber: number, side: SplitSide) => void;
  onOpenAddWidget: (lineNumber: number, side: SplitSide, startLineNumber?: number) => void;
}) => {
  const selectingStartRef = useRef<number | null>(null);
  const selectingSideRef = useRef<SplitSide | null>(null);
  const selectingEndRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);

  const findRoot = (el: HTMLElement): HTMLElement | null => {
    let cur: HTMLElement | null = el;
    while (cur) {
      if (cur.getAttribute("data-component") === "git-diff-view") return cur;
      cur = cur.parentElement;
    }
    return null;
  };

  const clearSelecting = useCallback(() => {
    if (!rootRef.current) return;
    rootRef.current.querySelectorAll("[data-selecting]").forEach((el) => {
      el.removeAttribute("data-selecting");
    });
  }, []);

  const updateSelectionHighlight = useCallback(
    (start: number, end: number) => {
      clearSelecting();
      const min = Math.min(start, end);
      const max = Math.max(start, end);
      if (!rootRef.current) return;
      const rows = rootRef.current.querySelectorAll(
        `tr[data-side="${SplitSide[side]}"]:not([data-state="hunk"]):not([data-state="extend"]):not([data-state="widget"])`,
      );
      for (const row of rows) {
        const lineEl = row.querySelector("[data-line-num]");
        if (!lineEl) continue;
        const num = parseInt(lineEl.getAttribute("data-line-num") || "", 10);
        if (num >= min && num <= max) {
          row.setAttribute("data-selecting", "true");
        }
      }
    },
    [clearSelecting, side],
  );

  const handleDragEnd = useCallback(() => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.userSelect = "";

    if (selectingStartRef.current != null && selectingSideRef.current != null) {
      const start = selectingStartRef.current;
      const end = selectingEndRef.current ?? start;
      clearSelecting();
      if (end !== start && movedRef.current) {
        onOpenAddWidget(end, selectingSideRef.current, start);
      } else {
        onOpenAddWidget(start, selectingSideRef.current);
      }
    }
    selectingStartRef.current = null;
    selectingSideRef.current = null;
    selectingEndRef.current = null;
    movedRef.current = false;
  }, [onOpenAddWidget, clearSelecting]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      movedRef.current = true;
      const x = e.clientX;
      const y = e.clientY;
      const elements = document.elementsFromPoint(x, y);
      let foundLine: number | null = null;

      for (const el of elements) {
        const tr = (el as HTMLElement).closest?.("tr");
        if (!tr) continue;
        const trSide = tr.getAttribute("data-side");
        if (trSide !== SplitSide[side]) continue;
        const state = tr.getAttribute("data-state");
        if (state === "hunk" || state === "extend" || state === "widget") continue;
        const lineEl = tr.querySelector("[data-line-num]");
        if (lineEl) {
          foundLine = parseInt(lineEl.getAttribute("data-line-num") || "", 10);
          break;
        }
      }

      if (foundLine != null && selectingStartRef.current != null) {
        selectingEndRef.current = foundLine;
        updateSelectionHighlight(selectingStartRef.current, foundLine);
      }
    },
    [side, updateSelectionHighlight],
  );

  const handleMouseUp = useCallback(() => {
    handleDragEnd();
    document.removeEventListener("mouseup", handleMouseUp as EventListener);
    document.removeEventListener("mousemove", handleMouseMove as EventListener);
  }, [handleDragEnd, handleMouseMove]);

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = "";
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div
      data-add-widget={SplitSide[side]}
      className={
        "diff-add-widget-wrapper invisible select-none transition-transform hover:scale-110 group-hover:visible" +
        (className ? " " + className : "")
      }
      style={{
        width: `calc(var(${diffFontSizeName}) * 1.4)`,
        height: `calc(var(${diffFontSizeName}) * 1.4)`,
        top: `calc(var(${diffFontSizeName}) * 0.1)`,
      }}
    >
      <button
        className="diff-add-widget z-[1] flex h-full w-full origin-center cursor-pointer items-center justify-center rounded-md text-[1.2em]"
        style={{
          color: `var(${addWidgetColorName})`,
          backgroundColor: `var(${addWidgetBGName})`,
        }}
        onMouseDownCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          selectingStartRef.current = lineNumber;
          selectingSideRef.current = side;
          selectingEndRef.current = null;
          movedRef.current = false;
          rootRef.current = findRoot(e.currentTarget as HTMLElement);
          document.body.style.userSelect = "none";
          document.addEventListener("mousemove", handleMouseMove);
          document.addEventListener("mouseup", handleMouseUp);
        }}
        onClick={(e) => {
          e.preventDefault();
        }}
      >
        +
      </button>
    </div>
  );
};

export const DiffUnifiedAddWidget = ({
  lineNumber,
  side,
  onWidgetClick,
  onOpenAddWidget,
}: {
  index: number;
  diffFile: DiffFile;
  lineNumber: number;
  side: SplitSide;
  onWidgetClick?: (lineNumber: number, side: SplitSide) => void;
  onOpenAddWidget: (lineNumber: number, side: SplitSide, startLineNumber?: number) => void;
}) => {
  const selectingStartRef = useRef<number | null>(null);
  const selectingSideRef = useRef<SplitSide | null>(null);
  const selectingEndRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);

  const findRoot = (el: HTMLElement): HTMLElement | null => {
    let cur: HTMLElement | null = el;
    while (cur) {
      if (cur.getAttribute("data-component") === "git-diff-view") return cur;
      cur = cur.parentElement;
    }
    return null;
  };

  const clearSelecting = useCallback(() => {
    if (!rootRef.current) return;
    rootRef.current.querySelectorAll("[data-selecting]").forEach((el) => {
      el.removeAttribute("data-selecting");
    });
  }, []);

  const updateSelectionHighlight = useCallback(
    (start: number, end: number) => {
      clearSelecting();
      const min = Math.min(start, end);
      const max = Math.max(start, end);
      if (!rootRef.current) return;
      const rows = rootRef.current.querySelectorAll(
        `tr[data-side="${SplitSide[side]}"]:not([data-state="hunk"]):not([data-state="extend"]):not([data-state="widget"])`,
      );
      for (const row of rows) {
        const numAttr =
          side === SplitSide.old
            ? row.querySelector("[data-line-old-num]")?.getAttribute("data-line-old-num")
            : row.querySelector("[data-line-new-num]")?.getAttribute("data-line-new-num");
        if (!numAttr) continue;
        const num = parseInt(numAttr, 10);
        if (num >= min && num <= max) {
          row.setAttribute("data-selecting", "true");
        }
      }
    },
    [clearSelecting, side],
  );

  const handleDragEnd = useCallback(() => {
    document.removeEventListener("mouseup", handleMouseUp);
    document.removeEventListener("mousemove", handleMouseMove);
    document.body.style.userSelect = "";

    if (selectingStartRef.current != null && selectingSideRef.current != null) {
      const start = selectingStartRef.current;
      const end = selectingEndRef.current ?? start;
      clearSelecting();
      if (end !== start && movedRef.current) {
        onOpenAddWidget(end, selectingSideRef.current, start);
      } else {
        onOpenAddWidget(start, selectingSideRef.current);
      }
    }
    selectingStartRef.current = null;
    selectingSideRef.current = null;
    selectingEndRef.current = null;
    movedRef.current = false;
  }, [onOpenAddWidget, clearSelecting]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      movedRef.current = true;
      const x = e.clientX;
      const y = e.clientY;
      const elements = document.elementsFromPoint(x, y);
      let foundLine: number | null = null;

      for (const el of elements) {
        const tr = (el as HTMLElement).closest?.("tr");
        if (!tr) continue;
        const trSide = tr.getAttribute("data-side");
        if (trSide !== SplitSide[side]) continue;
        const state = tr.getAttribute("data-state");
        if (state === "hunk" || state === "extend" || state === "widget") continue;
        const numAttr =
          side === SplitSide.old
            ? tr.querySelector("[data-line-old-num]")?.getAttribute("data-line-old-num")
            : tr.querySelector("[data-line-new-num]")?.getAttribute("data-line-new-num");
        if (numAttr) {
          foundLine = parseInt(numAttr, 10);
          break;
        }
      }

      if (foundLine != null && selectingStartRef.current != null) {
        selectingEndRef.current = foundLine;
        updateSelectionHighlight(selectingStartRef.current, foundLine);
      }
    },
    [side, updateSelectionHighlight],
  );

  const handleMouseUp = useCallback(() => {
    handleDragEnd();
    document.removeEventListener("mouseup", handleMouseUp as EventListener);
    document.removeEventListener("mousemove", handleMouseMove as EventListener);
  }, [handleDragEnd, handleMouseMove]);

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.userSelect = "";
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div
      data-add-widget={SplitSide[side]}
      className="diff-add-widget-wrapper invisible absolute left-[100%] translate-x-[-50%] select-none transition-transform hover:scale-110 group-hover:visible"
      style={{
        width: `calc(var(${diffFontSizeName}) * 1.4)`,
        height: `calc(var(${diffFontSizeName}) * 1.4)`,
        top: `calc(var(${diffFontSizeName}) * 0.1)`,
      }}
    >
      <button
        className="diff-add-widget z-[1] flex h-full w-full origin-center cursor-pointer items-center justify-center rounded-md text-[1.2em]"
        style={{
          color: `var(${addWidgetColorName})`,
          backgroundColor: `var(${addWidgetBGName})`,
        }}
        onMouseDownCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          selectingStartRef.current = lineNumber;
          selectingSideRef.current = side;
          selectingEndRef.current = null;
          movedRef.current = false;
          rootRef.current = findRoot(e.currentTarget as HTMLElement);
          document.body.style.userSelect = "none";
          document.addEventListener("mousemove", handleMouseMove);
          document.addEventListener("mouseup", handleMouseUp);
        }}
        onClick={(e) => {
          e.preventDefault();
        }}
      >
        +
      </button>
    </div>
  );
};
