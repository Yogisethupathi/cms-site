import { useState } from "react";
import { Plus, X, ArrowRight } from "lucide-react";
import { PLATFORMS, getPlatform } from "./socialShared.js";
import SocialEditModal from "./SocialEditModal.jsx";

const DEFAULT_LINKS = [
  { platform: "whatsapp", url: "", label: "" },
  { platform: "instagram", url: "", label: "" },
  { platform: "facebook", url: "", label: "" },
];

export default function SocialLinksBlock({ block, onUpdate, previewMode = false, toolbar = null }) {
  const links = block.links && block.links.length ? block.links : DEFAULT_LINKS;
  const [editing, setEditing] = useState(null);

  const openAdd = () => {
    const used = links.map((l) => l.platform);
    const next = PLATFORMS.find((p) => !used.includes(p.id)) || PLATFORMS[0];
    setEditing({ index: links.length, isNew: true, data: { platform: next.id, url: "", label: "" } });
  };

  const saveLink = (data) => {
    const idx = editing.index;
    onUpdate((b) => {
      const arr = [...(b.links && b.links.length ? b.links : links)];
      arr[idx] = data;
      return { links: arr };
    });
    setEditing(null);
  };

  const removeLink = (idx) => {
    onUpdate((b) => ({
      links: (b.links && b.links.length ? b.links : links).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
      <div className="flex items-start gap-4 flex-wrap">
        {links.map((l, i) => {
          const p = getPlatform(l.platform);
          const style = l.url ? { color: p.color, borderColor: p.color } : undefined;

          if (previewMode) {
            if (!l.url) return null;
            return (
              <a
                key={i}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1"
              >
                <span style={style} className="w-9 h-9 rounded-full flex items-center justify-center border bg-white">
                  <p.Icon className="w-4 h-4" />
                </span>
                {l.label ? <span className="text-[11px] font-medium">{l.label}</span> : null}
              </a>
            );
          }

          return (
            <div key={i} className="relative group/social flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => setEditing({ index: i, isNew: false, data: l })}
                title={l.url || "Set " + p.name + " link"}
                style={style}
                className="w-9 h-9 rounded-full flex items-center justify-center border bg-white hover:border-blue-400"
              >
                <p.Icon className="w-4 h-4" />
              </button>
              {l.label ? <span className="text-[11px] font-medium text-slate-600">{l.label}</span> : null}
              {l.url ? (
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open link"
                  className="hidden group-hover/social:flex absolute top-6 -right-1.5 w-4 h-4 rounded-full bg-blue-600 text-white items-center justify-center"
                >
                  <ArrowRight className="w-2.5 h-2.5 -rotate-45" />
                </a>
              ) : null}
              {links.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  title="Remove"
                  className="hidden group-hover/social:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              ) : null}
            </div>
          );
        })}

        {!previewMode ? (
          <button
            type="button"
            onClick={openAdd}
            title="Add another link"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500"
          >
            <Plus className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {!previewMode ? toolbar : null}

      {editing ? (
        <SocialEditModal
          initial={editing.data}
          isNew={editing.isNew}
          onSave={saveLink}
          onCancel={() => setEditing(null)}
        />
      ) : null}
    </div>
  );
}