"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
} from "lucide-react";
import {
  getSwatchHex,
  isColorOption,
  isMeasurementOption,
  SIZE_LABELS,
  sortVariantValues,
} from "@/components/variation/beauty-shades";

export interface AtelierFilterUIProps {
  availableFilters: Record<string, string[]>;
  colorHexMap?: Record<string, string>;
  priceBounds: { min: number; max: number };
  priceRange: { min: number; max: number };
  selectedVariants: Record<string, string[]>;
  activeFilterCount: number;
  totalProducts: number;
  onToggleVariant: (groupKey: string, value: string) => void;
  onPriceChange: (min: number, max: number) => void;
  onResetAll: () => void;
}

export default function AtelierFilterUI({
  availableFilters,
  colorHexMap = {},
  priceBounds,
  priceRange,
  selectedVariants,
  activeFilterCount,
  totalProducts,
  onToggleVariant,
  onPriceChange,
  onResetAll,
}: AtelierFilterUIProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    price: true,
  });
  const [mobileActivePopover, setMobileActivePopover] = useState<string | null>(
    null
  );
  const [localMin, setLocalMin] = useState<string>(String(priceRange.min));
  const [localMax, setLocalMax] = useState<string>(String(priceRange.max));

  const mobileContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalMin(String(priceRange.min));
    setLocalMax(String(priceRange.max));
  }, [priceRange.min, priceRange.max]);

  // Bahar click karne par mobile ka chhota popover band ho
  useEffect(() => {
    if (!mobileActivePopover) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        mobileContainerRef.current &&
        !mobileContainerRef.current.contains(e.target as Node)
      ) {
        setMobileActivePopover(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [mobileActivePopover]);

  const filterGroups = useMemo(
    () =>
      Object.entries(availableFilters).filter(
        ([, vals]) => Array.isArray(vals) && vals.length > 0
      ),
    [availableFilters]
  );

  const toggleMobilePopover = (key: string) => {
    setMobileActivePopover((prev) => (prev === key ? null : key));
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }));
  };

  const commitPriceValues = (nextMinRaw: string, nextMaxRaw: string) => {
    const minBound = Number.isFinite(priceBounds.min) ? priceBounds.min : 0;
    const maxBound = Number.isFinite(priceBounds.max)
      ? Math.max(minBound, priceBounds.max)
      : minBound;

    const parsedMin =
      nextMinRaw.trim() === "" ? minBound : Number(nextMinRaw);
    const parsedMax =
      nextMaxRaw.trim() === "" ? maxBound : Number(nextMaxRaw);

    const clampedMin = Math.max(
      minBound,
      Math.min(maxBound, Number.isFinite(parsedMin) ? parsedMin : minBound)
    );
    const clampedMax = Math.max(
      minBound,
      Math.min(maxBound, Number.isFinite(parsedMax) ? parsedMax : maxBound)
    );

    const safeMin = Math.min(clampedMin, clampedMax);
    const safeMax = Math.max(clampedMin, clampedMax);

    setLocalMin(String(safeMin));
    setLocalMax(String(safeMax));
    onPriceChange(safeMin, safeMax);
  };

  const applyPrice = () => {
    commitPriceValues(localMin, localMax);
  };

  const sliderMaxVal = (() => {
    const maxBound = Number.isFinite(priceBounds.max) ? priceBounds.max : 0;
    const minBound = Number.isFinite(priceBounds.min) ? priceBounds.min : 0;
    const parsed = Number(localMax);
    const currentMin = Math.max(minBound, Number(localMin) || minBound);
    if (!Number.isFinite(parsed)) return Math.max(currentMin, maxBound);
    return Math.max(currentMin, Math.min(maxBound, parsed));
  })();

  const isPriceFiltered =
    priceRange.min > priceBounds.min || priceRange.max < priceBounds.max;

  const renderPriceControls = (compact = false) => (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums">
        <span>₹{priceBounds.min}</span>
        <span className="font-medium text-ink">
          ₹{localMin || priceBounds.min} – ₹{localMax || priceBounds.max}
        </span>
        <span>₹{priceBounds.max}</span>
      </div>

      <input
        type="range"
        min={priceBounds.min}
        max={priceBounds.max}
        value={sliderMaxVal}
        onChange={(e) => {
          const val = String(e.target.value);
          setLocalMax(val);
          // Live price update taaki user ko turant product changes dikhen
          commitPriceValues(localMin, val);
        }}
        className="w-full cursor-pointer accent-stone-900"
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute left-2.5 top-1.5 text-xs text-stone-400">
            ₹
          </span>
          <input
            type="number"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full rounded-lg border border-stone-200 bg-[#F8F8F8] py-1.5 pl-6 pr-2 text-xs text-ink focus:border-ink focus:bg-white focus:outline-none"
            placeholder="Min"
          />
        </div>
        <span className="text-xs text-stone-400">–</span>
        <div className="relative flex-1">
          <span className="absolute left-2.5 top-1.5 text-xs text-stone-400">
            ₹
          </span>
          <input
            type="number"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full rounded-lg border border-stone-200 bg-[#F8F8F8] py-1.5 pl-6 pr-2 text-xs text-ink focus:border-ink focus:bg-white focus:outline-none"
            placeholder="Max"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={applyPrice}
          className="flex-1 cursor-pointer rounded-full bg-ink py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:opacity-90"
        >
          Apply Price
        </button>
        {isPriceFiltered && (
          <button
            type="button"
            onClick={() => {
              setLocalMin(String(priceBounds.min));
              setLocalMax(String(priceBounds.max));
              onPriceChange(priceBounds.min, priceBounds.max);
            }}
            className="cursor-pointer rounded-full border border-stone-300 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-stone-600 hover:text-ink"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );

  const renderGroupValues = (
    groupKey: string,
    rawValues: string[],
    compact = false
  ) => {
    const values = sortVariantValues(rawValues);
    const isColor = isColorOption(groupKey);
    const isMeasure = isMeasurementOption(groupKey);
    const activeList = selectedVariants[groupKey] || [];

    if (isColor) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {values.map((val) => {
            const isSelected = activeList.includes(val);
            const hex = getSwatchHex(
              val,
              colorHexMap[val.toLowerCase().trim()]
            );
            return (
              <button
                key={val}
                type="button"
                onClick={() => onToggleVariant(groupKey, val)}
                title={val}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
                  isSelected
                    ? "border-ink bg-ink text-white"
                    : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-stone-400"
                }`}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                  style={{ backgroundColor: hex }}
                />
                <span className="capitalize">{val}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (isMeasure) {
      return (
        <div className={compact ? "flex flex-wrap gap-1.5" : "grid grid-cols-3 gap-1.5"}>
          {values.map((item) => {
            const isSelected = activeList.includes(item);
            const fullTitle = SIZE_LABELS[item.toUpperCase()] || item;
            return (
              <button
                key={item}
                type="button"
                title={fullTitle}
                onClick={() => onToggleVariant(groupKey, item)}
                className={`cursor-pointer truncate rounded-lg border text-center text-xs font-medium transition ${
                  compact ? "px-3 py-1.5" : "px-2 py-1.5"
                } ${
                  isSelected
                    ? "border-ink bg-ink text-white"
                    : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-ink"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className={compact ? "flex flex-wrap gap-1.5" : "space-y-2"}>
        {values.map((val) => {
          const isSelected = activeList.includes(val);
          if (compact) {
            return (
              <button
                key={val}
                type="button"
                onClick={() => onToggleVariant(groupKey, val)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
                  isSelected
                    ? "border-ink bg-ink font-medium text-white"
                    : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-stone-400"
                }`}
              >
                <span>{val}</span>
                {isSelected && <Check className="h-3 w-3" />}
              </button>
            );
          }
          return (
            <label
              key={val}
              className="flex cursor-pointer items-center gap-2 text-xs text-stone-700 hover:text-ink"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleVariant(groupKey, val)}
                className="h-3.5 w-3.5 rounded border-stone-300 accent-stone-900"
              />
              <span>{val}</span>
            </label>
          );
        })}
      </div>
    );
  };

  const renderDesktopPanel = () => (
    <div className="space-y-5 text-ink">
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-ink">
            Refine
          </span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-medium text-white tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-stone-500 transition hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="border-b border-stone-200/80 pb-4">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-700"
        >
          <span>Price Range</span>
          {(openSections["price"] ?? true) ? (
            <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
          )}
        </button>

        {(openSections["price"] ?? true) && (
          <div className="mt-3">{renderPriceControls(false)}</div>
        )}
      </div>

      {/* Dynamic Groups */}
      {filterGroups.map(([groupKey, rawValues]) => {
        const isOpen = openSections[groupKey] ?? true;
        return (
          <div
            key={groupKey}
            className="border-b border-stone-200/80 pb-4 last:border-b-0"
          >
            <button
              type="button"
              onClick={() => toggleSection(groupKey)}
              className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-700"
            >
              <span>{groupKey}</span>
              {isOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
              )}
            </button>

            {isOpen && (
              <div className="mt-3 max-h-44 overflow-y-auto pr-1">
                {renderGroupValues(groupKey, rawValues, false)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const activeGroupEntry = filterGroups.find(
    ([key]) => key === mobileActivePopover
  );

  return (
    <>
      {/* Mobile Amazon-Style Horizontal Filter Chips + Compact Inline Popover */}
      <div ref={mobileContainerRef} className="relative mb-3 lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto border-y border-stone-200/80 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-600">
            <SlidersHorizontal className="h-3 w-3" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-ink px-1.5 py-0.2 text-[9.5px] text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </span>

          {/* Price Chip */}
          <button
            type="button"
            onClick={() => toggleMobilePopover("price")}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              mobileActivePopover === "price" || isPriceFiltered
                ? "border-ink bg-ink text-white"
                : "border-stone-200 bg-white text-stone-700"
            }`}
          >
            <span>Price</span>
            <ChevronDown className="h-3 w-3 opacity-75" />
          </button>

          {/* Dynamic Variant Chips (Size, Color, etc.) */}
          {filterGroups.map(([groupKey]) => {
            const count = (selectedVariants[groupKey] || []).length;
            const isOpen = mobileActivePopover === groupKey;
            return (
              <button
                key={groupKey}
                type="button"
                onClick={() => toggleMobilePopover(groupKey)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium capitalize transition ${
                  isOpen || count > 0
                    ? "border-ink bg-ink text-white"
                    : "border-stone-200 bg-white text-stone-700"
                }`}
              >
                <span>{groupKey}</span>
                {count > 0 && (
                  <span className="text-[10px] font-semibold">({count})</span>
                )}
                <ChevronDown className="h-3 w-3 opacity-75" />
              </button>
            );
          })}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setMobileActivePopover(null);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-stone-500 hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Compact Inline Dropdown Popover (Does NOT cover full screen or push products far down) */}
        {mobileActivePopover && (
          <div className="mt-2 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-lg">
            <div className="mb-2.5 flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  {mobileActivePopover === "price"
                    ? "Price Range"
                    : mobileActivePopover}
                </span>
                <span className="text-[11px] text-stone-400 tabular-nums">
                  ({totalProducts} items)
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileActivePopover(null)}
                aria-label="Close filter option"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {mobileActivePopover === "price" ? (
              renderPriceControls(true)
            ) : activeGroupEntry ? (
              <div className="max-h-48 overflow-y-auto pr-1">
                {renderGroupValues(
                  activeGroupEntry[0],
                  activeGroupEntry[1],
                  true
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Desktop Atelier Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:pr-7">
        <div className="sticky top-24 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs">
          {renderDesktopPanel()}
        </div>
      </aside>
    </>
  );
}