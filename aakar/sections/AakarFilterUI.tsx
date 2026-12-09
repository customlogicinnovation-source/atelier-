// // src/templates/fashion/aakar/sections/AakarFilterUI.tsx

// "use client";

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import {
//   ChevronDown,
//   ChevronUp,
//   RotateCcw,
//   SlidersHorizontal,
//   X,
//   Check,
// } from "lucide-react";
// import {
//   getSwatchHex,
//   isColorOption,
//   isMeasurementOption,
//   SIZE_LABELS,
//   sortVariantValues,
// } from "@/components/variation/beauty-shades";

// export interface AakarFilterUIProps {
//   availableFilters: Record<string, string[]>;
//   colorHexMap?: Record<string, string>;
//   priceBounds: { min: number; max: number };
//   priceRange: { min: number; max: number };
//   selectedVariants: Record<string, string[]>;
//   activeFilterCount: number;
//   totalProducts: number;
//   onToggleVariant: (groupKey: string, value: string) => void;
//   onPriceChange: (min: number, max: number) => void;
//   onResetAll: () => void;
// }

// export default function AakarFilterUI({
//   availableFilters,
//   colorHexMap = {},
//   priceBounds,
//   priceRange,
//   selectedVariants,
//   activeFilterCount,
//   totalProducts,
//   onToggleVariant,
//   onPriceChange,
//   onResetAll,
// }: AakarFilterUIProps) {
//   const [openSections, setOpenSections] = useState<Record<string, boolean>>({
//     price: true,
//   });
//   const [mobileActivePopover, setMobileActivePopover] = useState<string | null>(
//     null
//   );
//   const [localMin, setLocalMin] = useState<string>(String(priceRange.min));
//   const [localMax, setLocalMax] = useState<string>(String(priceRange.max));

//   const mobileContainerRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     setLocalMin(String(priceRange.min));
//     setLocalMax(String(priceRange.max));
//   }, [priceRange.min, priceRange.max]);

//   useEffect(() => {
//     if (!mobileActivePopover) return;
//     const handleOutside = (e: MouseEvent | TouchEvent) => {
//       if (
//         mobileContainerRef.current &&
//         !mobileContainerRef.current.contains(e.target as Node)
//       ) {
//         setMobileActivePopover(null);
//       }
//     };
//     document.addEventListener("mousedown", handleOutside);
//     document.addEventListener("touchstart", handleOutside, { passive: true });
//     return () => {
//       document.removeEventListener("mousedown", handleOutside);
//       document.removeEventListener("touchstart", handleOutside);
//     };
//   }, [mobileActivePopover]);

//   const filterGroups = useMemo(
//     () =>
//       Object.entries(availableFilters).filter(
//         ([, vals]) => Array.isArray(vals) && vals.length > 0
//       ),
//     [availableFilters]
//   );

//   const toggleMobilePopover = (key: string) => {
//     setMobileActivePopover((prev) => (prev === key ? null : key));
//   };

//   const toggleSection = (key: string) => {
//     setOpenSections((prev) => ({
//       ...prev,
//       [key]: !(prev[key] ?? true),
//     }));
//   };

//   const commitPriceValues = (nextMinRaw: string, nextMaxRaw: string) => {
//     const minBound = Number.isFinite(priceBounds.min) ? priceBounds.min : 0;
//     const maxBound = Number.isFinite(priceBounds.max)
//       ? Math.max(minBound, priceBounds.max)
//       : minBound;

//     const parsedMin = nextMinRaw.trim() === "" ? minBound : Number(nextMinRaw);
//     const parsedMax = nextMaxRaw.trim() === "" ? maxBound : Number(nextMaxRaw);

//     const clampedMin = Math.max(
//       minBound,
//       Math.min(maxBound, Number.isFinite(parsedMin) ? parsedMin : minBound)
//     );
//     const clampedMax = Math.max(
//       minBound,
//       Math.min(maxBound, Number.isFinite(parsedMax) ? parsedMax : maxBound)
//     );

//     const safeMin = Math.min(clampedMin, clampedMax);
//     const safeMax = Math.max(clampedMin, clampedMax);

//     setLocalMin(String(safeMin));
//     setLocalMax(String(safeMax));
//     onPriceChange(safeMin, safeMax);
//   };

//   const applyPrice = () => {
//     commitPriceValues(localMin, localMax);
//   };

//   const sliderMaxVal = (() => {
//     const maxBound = Number.isFinite(priceBounds.max) ? priceBounds.max : 0;
//     const minBound = Number.isFinite(priceBounds.min) ? priceBounds.min : 0;
//     const parsed = Number(localMax);
//     const currentMin = Math.max(minBound, Number(localMin) || minBound);
//     if (!Number.isFinite(parsed)) return Math.max(currentMin, maxBound);
//     return Math.max(currentMin, Math.min(maxBound, parsed));
//   })();

//   const isPriceFiltered =
//     priceRange.min > priceBounds.min || priceRange.max < priceBounds.max;

//   const renderPriceControls = (compact = false) => (
//     <div className={compact ? "space-y-3" : "space-y-4"}>
//       <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums">
//         <span>₹{priceBounds.min}</span>
//         <span className="font-semibold text-ink">
//           ₹{localMin || priceBounds.min} – ₹{localMax || priceBounds.max}
//         </span>
//         <span>₹{priceBounds.max}</span>
//       </div>

//       <input
//         type="range"
//         min={priceBounds.min}
//         max={priceBounds.max}
//         value={sliderMaxVal}
//         onChange={(e) => {
//           const val = String(e.target.value);
//           setLocalMax(val);
//           commitPriceValues(localMin, val);
//         }}
//         className="w-full cursor-pointer accent-stone-900"
//       />

//       <div className="flex items-center gap-2">
//         <div className="relative flex-1">
//           <span className="absolute left-2.5 top-1.5 text-xs text-stone-400">
//             ₹
//           </span>
//           <input
//             type="number"
//             value={localMin}
//             onChange={(e) => setLocalMin(e.target.value)}
//             onBlur={applyPrice}
//             onKeyDown={(e) => e.key === "Enter" && applyPrice()}
//             className="w-full rounded-xl border border-stone-200 bg-[#F8F8F8] py-1.5 pl-6 pr-2 text-xs text-ink transition focus:border-ink focus:bg-white focus:outline-none"
//             placeholder="Min"
//           />
//         </div>
//         <span className="text-xs text-stone-400">–</span>
//         <div className="relative flex-1">
//           <span className="absolute left-2.5 top-1.5 text-xs text-stone-400">
//             ₹
//           </span>
//           <input
//             type="number"
//             value={localMax}
//             onChange={(e) => setLocalMax(e.target.value)}
//             onBlur={applyPrice}
//             onKeyDown={(e) => e.key === "Enter" && applyPrice()}
//             className="w-full rounded-xl border border-stone-200 bg-[#F8F8F8] py-1.5 pl-6 pr-2 text-xs text-ink transition focus:border-ink focus:bg-white focus:outline-none"
//             placeholder="Max"
//           />
//         </div>
//       </div>

//       <div className="flex items-center gap-2">
//         <button
//           type="button"
//           onClick={applyPrice}
//           className="flex-1 cursor-pointer rounded-full bg-ink py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
//         >
//           Apply Price
//         </button>
//         {isPriceFiltered && (
//           <button
//             type="button"
//             onClick={() => {
//               setLocalMin(String(priceBounds.min));
//               setLocalMax(String(priceBounds.max));
//               onPriceChange(priceBounds.min, priceBounds.max);
//             }}
//             className="cursor-pointer rounded-full border border-stone-300 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-600 transition hover:border-ink hover:text-ink"
//           >
//             Reset
//           </button>
//         )}
//       </div>
//     </div>
//   );

//   const renderGroupValues = (
//     groupKey: string,
//     rawValues: string[],
//     compact = false
//   ) => {
//     const values = sortVariantValues(rawValues);
//     const isColor = isColorOption(groupKey);
//     const isMeasure = isMeasurementOption(groupKey);
//     const activeList = selectedVariants[groupKey] || [];

//     if (isColor) {
//       return (
//         <div className="flex flex-wrap gap-1.5">
//           {values.map((val) => {
//             const isSelected = activeList.includes(val);
//             const hex = getSwatchHex(
//               val,
//               colorHexMap[val.toLowerCase().trim()]
//             );
//             return (
//               <button
//                 key={val}
//                 type="button"
//                 onClick={() => onToggleVariant(groupKey, val)}
//                 title={val}
//                 className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all duration-200 ${
//                   isSelected
//                     ? "border-ink bg-ink text-white shadow-2xs"
//                     : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-stone-400"
//                 }`}
//               >
//                 <span
//                   className="h-3 w-3 shrink-0 rounded-full border border-black/20"
//                   style={{ backgroundColor: hex }}
//                 />
//                 <span className="capitalize">{val}</span>
//               </button>
//             );
//           })}
//         </div>
//       );
//     }

//     if (isMeasure) {
//       return (
//         <div
//           className={
//             compact ? "flex flex-wrap gap-1.5" : "grid grid-cols-3 gap-1.5"
//           }
//         >
//           {values.map((item) => {
//             const isSelected = activeList.includes(item);
//             const fullTitle = SIZE_LABELS[item.toUpperCase()] || item;
//             return (
//               <button
//                 key={item}
//                 type="button"
//                 title={fullTitle}
//                 onClick={() => onToggleVariant(groupKey, item)}
//                 className={`cursor-pointer truncate rounded-xl border text-center text-xs font-medium transition-all duration-200 ${
//                   compact ? "px-3 py-1.5" : "px-2 py-1.5"
//                 } ${
//                   isSelected
//                     ? "border-ink bg-ink text-white shadow-2xs"
//                     : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-ink"
//                 }`}
//               >
//                 {item}
//               </button>
//             );
//           })}
//         </div>
//       );
//     }

//     return (
//       <div className={compact ? "flex flex-wrap gap-1.5" : "space-y-2"}>
//         {values.map((val) => {
//           const isSelected = activeList.includes(val);
//           if (compact) {
//             return (
//               <button
//                 key={val}
//                 type="button"
//                 onClick={() => onToggleVariant(groupKey, val)}
//                 className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all duration-200 ${
//                   isSelected
//                     ? "border-ink bg-ink font-medium text-white"
//                     : "border-stone-200 bg-[#F8F8F8] text-stone-700 hover:border-stone-400"
//                 }`}
//               >
//                 <span>{val}</span>
//                 {isSelected && <Check className="h-3 w-3" />}
//               </button>
//             );
//           }
//           return (
//             <label
//               key={val}
//               className="flex cursor-pointer items-center gap-2 text-xs text-stone-700 transition hover:text-ink"
//             >
//               <input
//                 type="checkbox"
//                 checked={isSelected}
//                 onChange={() => onToggleVariant(groupKey, val)}
//                 className="h-3.5 w-3.5 rounded border-stone-300 accent-stone-900"
//               />
//               <span>{val}</span>
//             </label>
//           );
//         })}
//       </div>
//     );
//   };

//   const renderDesktopPanel = () => (
//     <div className="space-y-5 text-ink">
//       <div className="flex items-center justify-between border-b border-stone-200/80 pb-3.5">
//         <div className="flex items-center gap-2">
//           <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-ink">
//             Refine Edit
//           </span>
//           {activeFilterCount > 0 && (
//             <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
//               {activeFilterCount}
//             </span>
//           )}
//         </div>

//         {activeFilterCount > 0 && (
//           <button
//             type="button"
//             onClick={onResetAll}
//             className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-stone-500 transition hover:text-ink"
//           >
//             <RotateCcw className="h-3 w-3" />
//             <span>Reset</span>
//           </button>
//         )}
//       </div>

//       <div className="border-b border-stone-200/80 pb-4">
//         <button
//           type="button"
//           onClick={() => toggleSection("price")}
//           className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-700"
//         >
//           <span>Price Range</span>
//           {(openSections["price"] ?? true) ? (
//             <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
//           ) : (
//             <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
//           )}
//         </button>

//         {(openSections["price"] ?? true) && (
//           <div className="mt-3">{renderPriceControls(false)}</div>
//         )}
//       </div>

//       {filterGroups.map(([groupKey, rawValues]) => {
//         const isOpen = openSections[groupKey] ?? true;
//         return (
//           <div
//             key={groupKey}
//             className="border-b border-stone-200/80 pb-4 last:border-b-0"
//           >
//             <button
//               type="button"
//               onClick={() => toggleSection(groupKey)}
//               className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-700"
//             >
//               <span>{groupKey}</span>
//               {isOpen ? (
//                 <ChevronUp className="h-3.5 w-3.5 text-stone-500" />
//               ) : (
//                 <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
//               )}
//             </button>

//             {isOpen && (
//               <div className="mt-3 max-h-44 overflow-y-auto pr-1">
//                 {renderGroupValues(groupKey, rawValues, false)}
//               </div>
//             )}
//           </div>
//         );
//       })}
//     </div>
//   );

//   const activeGroupEntry = filterGroups.find(
//     ([key]) => key === mobileActivePopover
//   );

//   return (
//     <>
//       <div ref={mobileContainerRef} className="relative mb-3 lg:hidden">
//         <div className="flex items-center gap-2 overflow-x-auto border-y border-stone-200/80 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
//           <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-600">
//             <SlidersHorizontal className="h-3 w-3" />
//             <span>Filter</span>
//             {activeFilterCount > 0 && (
//               <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9.5px] font-bold text-white tabular-nums">
//                 {activeFilterCount}
//               </span>
//             )}
//           </span>

//           <button
//             type="button"
//             onClick={() => toggleMobilePopover("price")}
//             className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
//               mobileActivePopover === "price" || isPriceFiltered
//                 ? "border-ink bg-ink text-white"
//                 : "border-stone-200 bg-white text-stone-700"
//             }`}
//           >
//             <span>Price</span>
//             <ChevronDown className="h-3 w-3 opacity-75" />
//           </button>

//           {filterGroups.map(([groupKey]) => {
//             const count = (selectedVariants[groupKey] || []).length;
//             const isOpen = mobileActivePopover === groupKey;
//             return (
//               <button
//                 key={groupKey}
//                 type="button"
//                 onClick={() => toggleMobilePopover(groupKey)}
//                 className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium capitalize transition ${
//                   isOpen || count > 0
//                     ? "border-ink bg-ink text-white"
//                     : "border-stone-200 bg-white text-stone-700"
//                 }`}
//               >
//                 <span>{groupKey}</span>
//                 {count > 0 && (
//                   <span className="text-[10px] font-semibold">({count})</span>
//                 )}
//                 <ChevronDown className="h-3 w-3 opacity-75" />
//               </button>
//             );
//           })}

//           {activeFilterCount > 0 && (
//             <button
//               type="button"
//               onClick={() => {
//                 onResetAll();
//                 setMobileActivePopover(null);
//               }}
//               className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-stone-500 hover:text-ink"
//             >
//               <RotateCcw className="h-3 w-3" />
//               <span>Reset</span>
//             </button>
//           )}
//         </div>

//         {mobileActivePopover && (
//           <div className="mt-2 animate-[aakarFadeDown_180ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-2xl border border-stone-200 bg-white p-3.5 shadow-lg">
//             <div className="mb-2.5 flex items-center justify-between border-b border-stone-100 pb-2">
//               <div className="flex items-center gap-2">
//                 <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
//                   {mobileActivePopover === "price"
//                     ? "Price Range"
//                     : mobileActivePopover}
//                 </span>
//                 <span className="text-[11px] text-stone-400 tabular-nums">
//                   ({totalProducts} items)
//                 </span>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setMobileActivePopover(null)}
//                 aria-label="Close filter option"
//                 className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-ink"
//               >
//                 <X className="h-3.5 w-3.5" />
//               </button>
//             </div>

//             {mobileActivePopover === "price" ? (
//               renderPriceControls(true)
//             ) : activeGroupEntry ? (
//               <div className="max-h-48 overflow-y-auto pr-1">
//                 {renderGroupValues(
//                   activeGroupEntry[0],
//                   activeGroupEntry[1],
//                   true
//                 )}
//               </div>
//             ) : null}
//           </div>
//         )}
//       </div>

//       <aside className="hidden w-64 shrink-0 lg:block lg:pr-7">
//         <div className="sticky top-24 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs">
//           {renderDesktopPanel()}
//         </div>
//       </aside>
//     </>
//   );
// }
// src/templates/fashion/aakar/sections/AakarFilterUI.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
  Sparkles,
  Plus,
  Minus,
} from "lucide-react";
import {
  getSwatchHex,
  isColorOption,
  isMeasurementOption,
  SIZE_LABELS,
  sortVariantValues,
} from "@/components/variation/beauty-shades";

export interface AakarFilterUIProps {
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

const INITIAL_VALUES_LIMIT = 6;
const INITIAL_GROUPS_LIMIT = 4;

const SECTION_ACCENTS = ["#F39C00", "#009EB0", "#F28B9C", "#C87D4B"];

export default function AakarFilterUI({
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
}: AakarFilterUIProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    price: true,
  });
  const [expandedValueGroups, setExpandedValueGroups] = useState<
    Record<string, boolean>
  >({});
  const [showAllGroups, setShowAllGroups] = useState(false);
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

  const visibleDesktopGroups = useMemo(() => {
    if (showAllGroups || filterGroups.length <= INITIAL_GROUPS_LIMIT) {
      return filterGroups;
    }
    return filterGroups.slice(0, INITIAL_GROUPS_LIMIT);
  }, [filterGroups, showAllGroups]);

  const hiddenGroupsCount = Math.max(
    0,
    filterGroups.length - INITIAL_GROUPS_LIMIT
  );

  const activeChips = useMemo(() => {
    const chips: Array<{ groupKey: string; value: string; isColor: boolean }> =
      [];
    for (const [groupKey, vals] of Object.entries(selectedVariants || {})) {
      if (!Array.isArray(vals) || vals.length === 0) continue;
      const isColor = isColorOption(groupKey);
      for (const val of vals) {
        chips.push({ groupKey, value: val, isColor });
      }
    }
    return chips;
  }, [selectedVariants]);

  const toggleMobilePopover = (key: string) => {
    setMobileActivePopover((prev) => (prev === key ? null : key));
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }));
  };

  const toggleGroupValuesExpand = (groupKey: string) => {
    setExpandedValueGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const commitPriceValues = (nextMinRaw: string, nextMaxRaw: string) => {
    const minBound = Number.isFinite(priceBounds.min) ? priceBounds.min : 0;
    const maxBound = Number.isFinite(priceBounds.max)
      ? Math.max(minBound, priceBounds.max)
      : minBound;

    const parsedMin = nextMinRaw.trim() === "" ? minBound : Number(nextMinRaw);
    const parsedMax = nextMaxRaw.trim() === "" ? maxBound : Number(nextMaxRaw);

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

  const sliderPercent = useMemo(() => {
    const span = priceBounds.max - priceBounds.min;
    if (span <= 0) return 100;
    return Math.max(
      0,
      Math.min(100, ((sliderMaxVal - priceBounds.min) / span) * 100)
    );
  }, [sliderMaxVal, priceBounds.min, priceBounds.max]);

  const isPriceFiltered =
    priceRange.min > priceBounds.min || priceRange.max < priceBounds.max;

  const renderPriceControls = (compact = false) => (
    <div className={compact ? "space-y-3" : "space-y-3.5"}>
      <div className="flex items-center justify-between rounded-2xl border border-stone-200/70 bg-gradient-to-r from-[#FAF7F2] to-[#FDE2C8]/35 px-3.5 py-2 text-xs tabular-nums">
        <span className="font-medium text-stone">₹{priceBounds.min}</span>
        <span className="font-display text-[13px] font-black text-[#0D2842]">
          ₹{localMin || priceBounds.min} – ₹{localMax || priceBounds.max}
        </span>
        <span className="font-medium text-stone">₹{priceBounds.max}</span>
      </div>

      {/* Gradient Slider */}
      <div className="relative flex items-center py-1">
        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/90">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${sliderPercent}%`,
              background:
                "linear-gradient(90deg, #F39C00 0%, #F28B9C 55%, #009EB0 100%)",
            }}
          />
        </div>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          value={sliderMaxVal}
          onChange={(e) => {
            const val = String(e.target.value);
            setLocalMax(val);
            commitPriceValues(localMin, val);
          }}
          aria-label="Price slider"
          className="aakar-price-slider absolute inset-0 z-10 h-5 w-full cursor-pointer appearance-none bg-transparent"
        />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone">
            ₹
          </span>
          <input
            type="number"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full rounded-full border border-stone-200 bg-[#FAF7F2] py-1.5 pl-6.5 pr-2.5 text-xs font-semibold text-ink tabular-nums transition focus:border-[#009EB0] focus:bg-white focus:outline-none"
            placeholder="Min"
          />
        </div>
        <span className="text-xs font-bold text-stone">–</span>
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone">
            ₹
          </span>
          <input
            type="number"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full rounded-full border border-stone-200 bg-[#FAF7F2] py-1.5 pl-6.5 pr-2.5 text-xs font-semibold text-ink tabular-nums transition focus:border-[#009EB0] focus:bg-white focus:outline-none"
            placeholder="Max"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={applyPrice}
          className="aakar-filter-apply-btn flex-1 cursor-pointer rounded-full py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white transition-all duration-300 hover:-translate-y-0.5 active:scale-96"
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
            className="cursor-pointer rounded-full border border-stone-200 bg-[#FAF7F2] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-stone transition hover:border-ink hover:text-ink"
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

    const hasHiddenSelected = values
      .slice(INITIAL_VALUES_LIMIT)
      .some((v) => activeList.includes(v));
    const isExpanded =
      compact || Boolean(expandedValueGroups[groupKey]) || hasHiddenSelected;

    const displayedValues = isExpanded
      ? values
      : values.slice(0, INITIAL_VALUES_LIMIT);
    const hiddenCount = Math.max(0, values.length - INITIAL_VALUES_LIMIT);

    const renderShowMoreToggle = () => {
      if (compact || values.length <= INITIAL_VALUES_LIMIT) return null;
      return (
        <button
          type="button"
          onClick={() => toggleGroupValuesExpand(groupKey)}
          className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-200/90 bg-gradient-to-r from-[#FAF7F2] to-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0D2842] shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F39C00] hover:bg-[#FDE2C8]/40"
        >
          {isExpanded ? (
            <>
              <Minus className="h-2.5 w-2.5 text-[#C87D4B]" />
              <span>Show Less</span>
            </>
          ) : (
            <>
              <Plus className="h-2.5 w-2.5 text-[#F39C00]" />
              <span>Show More ({hiddenCount})</span>
            </>
          )}
        </button>
      );
    };

    if (isColor) {
      return (
        <div>
          <div className="flex flex-wrap gap-2">
            {displayedValues.map((val) => {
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
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all duration-300 active:scale-95 ${
                    isSelected
                      ? "border-[#0D2842] bg-[#0D2842] font-semibold text-white shadow-sm"
                      : "border-stone-200/90 bg-[#FAF7F2] text-stone-700 hover:-translate-y-0.5 hover:border-[#009EB0]/60 hover:bg-white"
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 shrink-0 rounded-full border transition-transform duration-200 ${
                      isSelected
                        ? "scale-110 border-white ring-2 ring-white/40"
                        : "border-black/20"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                  <span className="capitalize">{val}</span>
                  {isSelected && <Check className="h-3 w-3 text-amber-300" />}
                </button>
              );
            })}
          </div>
          {renderShowMoreToggle()}
        </div>
      );
    }

    if (isMeasure) {
      return (
        <div>
          <div
            className={
              compact ? "flex flex-wrap gap-1.5" : "grid grid-cols-3 gap-2"
            }
          >
            {displayedValues.map((item) => {
              const isSelected = activeList.includes(item);
              const fullTitle = SIZE_LABELS[item.toUpperCase()] || item;
              return (
                <button
                  key={item}
                  type="button"
                  title={fullTitle}
                  onClick={() => onToggleVariant(groupKey, item)}
                  className={`cursor-pointer truncate rounded-full border text-center text-[11px] font-bold uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                    compact ? "px-3.5 py-1.5" : "px-2.5 py-1.5"
                  } ${
                    isSelected
                      ? "border-[#0D2842] bg-[#0D2842] text-white shadow-sm"
                      : "border-stone-200/90 bg-[#FAF7F2] text-stone-700 hover:-translate-y-0.5 hover:border-[#F39C00]/60 hover:bg-white"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          {renderShowMoreToggle()}
        </div>
      );
    }

    return (
      <div>
        <div className="flex flex-wrap gap-1.5">
          {displayedValues.map((val) => {
            const isSelected = activeList.includes(val);
            return (
              <button
                key={val}
                type="button"
                onClick={() => onToggleVariant(groupKey, val)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all duration-300 active:scale-95 ${
                  isSelected
                    ? "border-[#0D2842] bg-[#0D2842] font-semibold text-white shadow-sm"
                    : "border-stone-200/90 bg-[#FAF7F2] text-stone-700 hover:-translate-y-0.5 hover:border-[#F28B9C]/70 hover:bg-white"
                }`}
              >
                <span>{val}</span>
                {isSelected && <Check className="h-3 w-3 text-amber-300" />}
              </button>
            );
          })}
        </div>
        {renderShowMoreToggle()}
      </div>
    );
  };

  const renderDesktopPanel = () => (
    <div className="overflow-hidden rounded-[26px] border border-stone-200/80 bg-white shadow-[0_18px_40px_-20px_rgba(20,18,16,0.22)]">
      {/* Angled Couture Filter Header Band */}
      <div className="relative overflow-hidden px-4 pt-4 pb-6">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-full"
          style={{
            background:
              "linear-gradient(125deg, #F39C00 0%, #F28B9C 52%, #009EB0 100%)",
            clipPath: "polygon(0 0, 100% 0, 100% 70%, 0 100%)",
          }}
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#FDE2C8] text-[#0D2842] shadow-sm">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <div>
              <h2 className="font-display text-[13px] font-black italic uppercase tracking-[0.14em] text-[#0D2842]">
                Refine Edit
              </h2>
              <p className="text-[10.5px] font-semibold text-white/95 tabular-nums">
                {totalProducts} {totalProducts === 1 ? "piece" : "pieces"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {activeFilterCount > 0 && (
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-white bg-[#FDE2C8] px-2 font-display text-[11px] font-black text-[#0D2842] shadow-xs tabular-nums">
                {activeFilterCount}
              </span>
            )}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                title="Reset all filters"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0D2842] shadow-xs transition hover:scale-105 hover:bg-white"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Removable Active Chips */}
      {activeChips.length > 0 && (
        <div className="border-b border-stone-100 bg-[#FAF7F2]/80 px-4 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {activeChips.map((chip) => (
              <button
                key={`${chip.groupKey}-${chip.value}`}
                type="button"
                onClick={() => onToggleVariant(chip.groupKey, chip.value)}
                className="group/chip inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0D2842]/15 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#0D2842] shadow-2xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                {chip.isColor && (
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{
                      backgroundColor: getSwatchHex(
                        chip.value,
                        colorHexMap[chip.value.toLowerCase().trim()]
                      ),
                    }}
                  />
                )}
                <span>{chip.value}</span>
                <X className="h-3 w-3 opacity-60 transition group-hover/chip:opacity-100" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter Sections */}
      <div className="space-y-4 p-4 text-ink">
        <div className="border-b border-stone-100 pb-4">
          <button
            type="button"
            onClick={() => toggleSection("price")}
            className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0D2842]"
          >
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#F39C00]" />
              Price Range
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-stone transition-transform duration-300 ${
                (openSections["price"] ?? true) ? "rotate-180" : ""
              }`}
            />
          </button>

          {(openSections["price"] ?? true) && (
            <div className="mt-3 animate-[aakarFadeDown_200ms_ease-out_both]">
              {renderPriceControls(false)}
            </div>
          )}
        </div>

        {visibleDesktopGroups.map(([groupKey, rawValues], idx) => {
          const isOpen = openSections[groupKey] ?? true;
          const dotColor = SECTION_ACCENTS[(idx + 1) % SECTION_ACCENTS.length];
          const selectedCount = (selectedVariants[groupKey] || []).length;

          return (
            <div
              key={groupKey}
              className="border-b border-stone-100 pb-4 last:border-b-0 last:pb-1"
            >
              <button
                type="button"
                onClick={() => toggleSection(groupKey)}
                className="flex w-full cursor-pointer items-center justify-between py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0D2842]"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span>{groupKey}</span>
                  {selectedCount > 0 && (
                    <span className="rounded-full bg-[#FDE2C8] px-1.5 py-0.2 text-[9.5px] font-black text-[#0D2842] tabular-nums">
                      {selectedCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-stone transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="mt-3 animate-[aakarFadeDown_200ms_ease-out_both]">
                  {renderGroupValues(groupKey, rawValues, false)}
                </div>
              )}
            </div>
          );
        })}

        {/* Show More / Show Less Filter Sections Toggle */}
        {hiddenGroupsCount > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowAllGroups((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-200 bg-gradient-to-r from-[#FDE2C8]/60 via-white to-[#FDD7CC]/60 py-2.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#0D2842] shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0D2842]/30 hover:shadow-sm"
            >
              {showAllGroups ? (
                <>
                  <Minus className="h-3 w-3 text-[#C87D4B]" />
                  <span>Show Less Filters</span>
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3 text-[#009EB0]" />
                  <span>Show More Filters (+{hiddenGroupsCount})</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const activeGroupEntry = filterGroups.find(
    ([key]) => key === mobileActivePopover
  );

  return (
    <>
      {/* MOBILE FILTER BAR & POPOVER */}
      <div ref={mobileContainerRef} className="relative mb-3 lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto border-y border-stone-200/80 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FDE2C8] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0D2842] shadow-2xs">
            <Sparkles className="h-3 w-3 text-[#C87D4B]" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#0D2842] px-1.5 py-0.2 text-[9.5px] font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </span>

          <button
            type="button"
            onClick={() => toggleMobilePopover("price")}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
              mobileActivePopover === "price" || isPriceFiltered
                ? "border-[#0D2842] bg-[#0D2842] text-white shadow-2xs"
                : "border-stone-200 bg-white text-stone-700 hover:border-accent/50"
            }`}
          >
            <span>Price</span>
            <ChevronDown className="h-3 w-3 opacity-75" />
          </button>

          {filterGroups.map(([groupKey]) => {
            const count = (selectedVariants[groupKey] || []).length;
            const isOpen = mobileActivePopover === groupKey;
            return (
              <button
                key={groupKey}
                type="button"
                onClick={() => toggleMobilePopover(groupKey)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3.5 py-1 text-[11px] font-semibold capitalize transition-all duration-200 ${
                  isOpen || count > 0
                    ? "border-[#0D2842] bg-[#0D2842] text-white shadow-2xs"
                    : "border-stone-200 bg-white text-stone-700 hover:border-accent/50"
                }`}
              >
                <span>{groupKey}</span>
                {count > 0 && (
                  <span className="text-[10px] font-bold text-amber-300">
                    ({count})
                  </span>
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
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-stone-200 bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-stone-600 transition hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {mobileActivePopover && (
          <div className="mt-2 animate-[aakarCardUp_280ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-[22px] border border-stone-200/90 bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-xs font-black italic uppercase tracking-[0.14em] text-[#0D2842]">
                  {mobileActivePopover === "price"
                    ? "Price Range"
                    : mobileActivePopover}
                </span>
                <span className="rounded-full bg-[#FAF7F2] px-2 py-0.5 text-[10px] font-semibold text-stone tabular-nums">
                  {totalProducts} items
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileActivePopover(null)}
                aria-label="Close filter option"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-stone-200 text-stone-500 transition hover:bg-stone-100 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {mobileActivePopover === "price" ? (
              renderPriceControls(true)
            ) : activeGroupEntry ? (
              <div className="max-h-52 overflow-y-auto pr-1">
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

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden w-68 shrink-0 lg:block lg:pr-7">
        <div className="sticky top-24">{renderDesktopPanel()}</div>
      </aside>

      <style jsx global>{`
        .aakar-filter-apply-btn {
          background: linear-gradient(135deg, #0b3253 0%, #164e7d 100%);
          box-shadow: 0 8px 18px -8px rgba(11, 50, 83, 0.55);
        }
        .aakar-filter-apply-btn:hover {
          background: linear-gradient(135deg, #f39c00 0%, #c87d4b 100%);
          box-shadow: 0 10px 20px -8px rgba(243, 156, 0, 0.55);
        }
        .aakar-price-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 17px;
          width: 17px;
          border-radius: 9999px;
          background: #fde2c8;
          border: 2.5px solid #0b3253;
          box-shadow: 0 2px 6px rgba(11, 50, 83, 0.28);
          cursor: pointer;
          transition: transform 180ms ease;
        }
        .aakar-price-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
      `}</style>
    </>
  );
}






