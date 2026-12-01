import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, Search, X, Navigation, Pencil, Loader2 } from "lucide-react";

// Free embed (no API key needed)
const embedUrl = (p, zoom = 15) => {
  const q = p.lat != null && p.lon != null ? `${p.lat},${p.lon}` : p.name;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${zoom}&output=embed`;
};
const directionsUrl = (p) => {
  const dest = p.lat != null && p.lon != null ? `${p.lat},${p.lon}` : p.name;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
};

const HEIGHTS = { S: 260, M: 380, L: 520 };

function PlaceSearchModal({ initial = "", onPick, onClose }) {
  const [query, setQuery] = useState(initial);
  // The text Google is asked to show. Updated after typing pauses, or when a suggestion is clicked.
  const [previewQuery, setPreviewQuery] = useState(initial);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  // Optional helper list from OpenStreetMap. It does NOT know every business,
  // so the Google preview below is what decides the final map.
  const fetchSuggestions = async (text) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=0&q=${encodeURIComponent(text)}`,
        { signal: ctrl.signal, headers: { Accept: "application/json" } }
      );
      const data = await res.json();
      setSuggestions(data.map((d) => ({ name: d.display_name })));
    } catch (e) {
      if (e.name !== "AbortError") setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => {
      setPreviewQuery(q);
      fetchSuggestions(q);
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const confirm = () => {
    const q = query.trim();
    if (q) onPick({ name: q, lat: null, lon: null });
  };

  const chooseSuggestion = (name) => {
    setQuery(name);
    setPreviewQuery(name);
    setSuggestions([]);
  };

  // Render on document.body (outside the site canvas) so the site header and
  // browser bar can never paint over the modal.
  return createPortal(
    <div
      data-modal="true"
      className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden text-left"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">Add a map</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setPreviewQuery(query.trim());
                  setSuggestions([]);
                }
              }}
              placeholder="Type any place or business, e.g. Theobroma Anna Nagar, Chennai"
              className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {loading && <Loader2 className="w-4 h-4 text-slate-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />}
          </div>

          {suggestions.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
              {suggestions.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => chooseSuggestion(r.name)}
                  className="w-full flex items-start gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50"
                >
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                  <span className="flex-1 text-slate-700 leading-snug">{r.name}</span>
                </button>
              ))}
            </div>
          )}

          {previewQuery.trim().length >= 3 ? (
            <div>
              <div className="rounded-xl overflow-hidden border border-slate-200 h-52">
                <iframe
                  key={previewQuery}
                  title="Google Maps preview"
                  src={embedUrl({ name: previewQuery.trim(), lat: null, lon: null })}
                  className="w-full h-full"
                  loading="lazy"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                This is the live Google Maps result. Add the city or area to narrow it down.
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500">
              Type at least 3 letters. The map is loaded straight from Google Maps, so any place Google knows will show.
            </p>
          )}

          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={confirm}
              disabled={!query.trim()}
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all bg-blue-600 hover:bg-blue-700 !text-white disabled:bg-slate-200 disabled:hover:bg-slate-200 disabled:!text-slate-500 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <MapPin className="w-3.5 h-3.5" /> Add to site
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function MapBlock({ block, onUpdate, previewMode = false }) {
  const [open, setOpen] = useState(false);
  const place = block.place || null;
  const heightKey = block.height || "M";
  const title = block.title ?? "Find us here";

  const pickPlace = (p) => {
    onUpdate(() => ({ place: p }));
    setOpen(false);
  };

  if (!place) {
    if (previewMode) return null;
    return (
      <div className="px-10 py-8 border-b border-gray-100">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full max-w-2xl mx-auto aspect-[3/1] min-h-[150px] rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/30 text-slate-400 hover:text-blue-600 flex flex-col items-center justify-center gap-2 transition-all"
        >
          <MapPin className="w-7 h-7" />
          <span className="text-sm font-semibold">Search a place and add the map</span>
        </button>
        {open && <PlaceSearchModal onPick={pickPlace} onClose={() => setOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="px-6 sm:px-10 py-8 border-b border-gray-100">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div
              contentEditable={!previewMode}
              suppressContentEditableWarning
              onBlur={(e) => onUpdate(() => ({ title: e.currentTarget.textContent }))}
              className="outline-none text-2xl font-bold rounded-lg px-1 -mx-1"
            >
              {title}
            </div>
            <p className="text-xs opacity-70 mt-1 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span className="leading-snug">{place.name}</span>
            </p>
          </div>
          <a
            href={directionsUrl(place)}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 !text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" /> Directions
          </a>
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: HEIGHTS[heightKey] }}>
          <iframe
            title={`Map of ${place.name}`}
            src={embedUrl(place)}
            className="w-full h-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        {!previewMode && (
          <div className="flex items-center justify-between mt-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Pencil className="w-3.5 h-3.5" /> Change place
            </button>
            <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
              {Object.keys(HEIGHTS).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onUpdate(() => ({ height: h }))}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    heightKey === h ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {open && <PlaceSearchModal initial={place.name} onPick={pickPlace} onClose={() => setOpen(false)} />}
    </div>
  );
}