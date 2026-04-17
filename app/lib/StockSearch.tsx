"use client";
import { useState, useRef, useEffect } from "react";
import { searchStocks, StockSuggestion } from "./stocks";

interface StockSearchProps {
  value: string;
  onChange: (name: string, stock?: StockSuggestion) => void;
  placeholder?: string;
  className?: string;
}

const marketCapColor = (cap: string) => {
  if (cap === "Large Cap") return "text-blue-400";
  if (cap === "Mid Cap") return "text-yellow-400";
  if (cap === "Small Cap") return "text-green-400";
  if (cap === "ETF") return "text-purple-400";
  if (cap === "US") return "text-cyan-400";
  return "text-gray-400";
};

export default function StockSearch({ value, onChange, placeholder, className }: StockSearchProps) {
  const [query, setQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState<StockSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleInput = (val: string) => {
    setQuery(val);
    onChange(val);
    if (val.length >= 1) {
      const results = searchStocks(val);
      setSuggestions(results);
      setShowDropdown(results.length > 0);
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
    setHighlighted(0);
  };

  const handleSelect = (stock: StockSuggestion) => {
    setQuery(stock.name);
    onChange(stock.name, stock);
    setShowDropdown(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted(h => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted(h => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (suggestions[highlighted]) handleSelect(suggestions[highlighted]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  return (
    <div ref={ref} className="relative w-full">
      <input
        className={className || "w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"}
        placeholder={placeholder || "Search company name or ticker..."}
        value={query}
        onChange={e => handleInput(e.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck={false}
      />
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-600 rounded-xl shadow-2xl overflow-hidden">
          {suggestions.map((stock, idx) => (
            <div
              key={`${stock.ticker}-${idx}`}
              className={`flex items-center justify-between px-3 py-2.5 cursor-pointer transition-colors ${
                idx === highlighted ? "bg-gray-600" : "hover:bg-gray-700"
              }`}
              onMouseDown={e => { e.preventDefault(); handleSelect(stock); }}>
              <div className="flex items-center gap-3">
                <div className="bg-gray-900 rounded px-1.5 py-0.5 min-w-16 text-center flex-shrink-0">
                  <p className="text-white text-xs font-mono font-bold">{stock.ticker}</p>
                </div>
                <div>
                  <p className="text-white text-sm">{stock.name}</p>
                  <p className="text-gray-400 text-xs">{stock.sector}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className={`text-xs font-medium ${marketCapColor(stock.marketCap)}`}>
                  {stock.marketCap}
                </p>
                <p className="text-gray-500 text-xs">{stock.exchange}</p>
              </div>
            </div>
          ))}
          <div className="px-3 py-1.5 bg-gray-900 border-t border-gray-700">
            <p className="text-gray-600 text-xs">↑↓ navigate · Enter to select · Esc to close</p>
          </div>
        </div>
      )}
    </div>
  );
}