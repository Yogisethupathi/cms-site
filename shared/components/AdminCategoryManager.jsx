import React, { useState, useEffect, useRef } from "react";
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Eye,
  EyeOff,
  Home,
  ArrowUp,
  ArrowDown,
  Upload,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadImageFile,
} from "../utils/ecommerceApi.js";
import { toast } from "../utils/toast.js";

export default function AdminCategoryManager({ siteId, onClose }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    image: "",
    subcategories: [],
    isEnabled: true,
    showOnHome: true,
    displayOrder: 1,
  });
  const [subInput, setSubInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  const loadData = async () => {
    if (!siteId) return;
    try {
      setLoading(true);
      const list = await fetchCategories(siteId, true);
      setCategories(list);
    } catch (err) {
      console.error("[AdminCategoryManager] Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [siteId]);

  const handleStartCreate = () => {
    setEditingId(null);
    setFormData({
      name: "",
      image: "",
      subcategories: [],
      isEnabled: true,
      showOnHome: true,
      displayOrder: categories.length + 1,
    });
    setSubInput("");
    setIsCreating(true);
  };

  const handleStartEdit = (cat) => {
    setIsCreating(false);
    setEditingId(cat._id);
    setFormData({
      name: cat.name || "",
      image: cat.image || "",
      subcategories: (cat.subcategories || []).map((s) => (typeof s === "string" ? s : s.name)),
      isEnabled: cat.isEnabled !== false,
      showOnHome: cat.showOnHome !== false,
      displayOrder: cat.displayOrder || 1,
    });
    setSubInput("");
  };

  const handleAddSubcategory = () => {
    if (!subInput.trim()) return;
    if (formData.subcategories.includes(subInput.trim())) {
      toast.error("Subcategory already added");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      subcategories: [...prev.subcategories, subInput.trim()],
    }));
    setSubInput("");
  };

  const handleRemoveSubcategory = (subName) => {
    setFormData((prev) => ({
      ...prev,
      subcategories: prev.subcategories.filter((s) => s !== subName),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      if (editingId) {
        const res = await updateCategory(editingId, formData);
        if (res?.success) {
          toast.success("Category updated successfully!");
          setEditingId(null);
          await loadData();
        } else {
          toast.error(res?.message || "Failed to update category");
        }
      } else {
        const res = await createCategory(siteId, formData);
        if (res?.success) {
          toast.success("Category created successfully!");
          setIsCreating(false);
          await loadData();
        } else {
          toast.error(res?.message || "Failed to create category");
        }
      }
    } catch (err) {
      toast.error(err.message || "Error saving category");
    }
  };

  const handleDelete = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      const res = await deleteCategory(catId);
      if (res?.success) {
        toast.success("Category deleted");
        await loadData();
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete category");
    }
  };

  const handleToggleEnable = async (cat) => {
    try {
      const res = await updateCategory(cat._id, { isEnabled: !cat.isEnabled });
      if (res?.success) {
        toast.success(`Category ${!cat.isEnabled ? "enabled" : "disabled"}`);
        await loadData();
      }
    } catch (err) {
      toast.error(err.message || "Error toggling category status");
    }
  };

  const handleToggleHome = async (cat) => {
    try {
      const res = await updateCategory(cat._id, { showOnHome: !cat.showOnHome });
      if (res?.success) {
        toast.success(`Homepage visibility ${!cat.showOnHome ? "enabled" : "disabled"}`);
        await loadData();
      }
    } catch (err) {
      toast.error(err.message || "Error updating homepage visibility");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm text-slate-800 text-xs">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
            <Layers className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Website Categories &amp; Navigation</h3>
            <p className="text-[11px] text-slate-500">Manage store categories, subcategories, and homepage cards</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Category Editor / Creation Form */}
      {(isCreating || editingId) && (
        <form onSubmit={handleSave} className="p-5 border-b border-indigo-100 bg-indigo-50/40 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-slate-900 text-xs">
              {editingId ? "Edit Category" : "Create New Category"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingId(null);
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Smartphones &amp; Accessories"
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Image URL or Upload File</label>
              <div className="flex items-center gap-2">
                {formData.image && (
                  <img
                    src={formData.image}
                    alt={formData.name || "Category"}
                    className="w-8 h-8 rounded-lg border border-slate-200 object-cover bg-white shrink-0"
                  />
                )}
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://... or upload image file"
                  className="flex-1 min-w-0 px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-white"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                  title="Upload image from file"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? "Uploading..." : "Upload File"}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setUploadingImage(true);
                    try {
                      const uploadedUrl = await uploadImageFile(file, "image");
                      if (uploadedUrl) {
                        setFormData((prev) => ({ ...prev, image: uploadedUrl }));
                        toast.success("Category image uploaded");
                      }
                    } catch (err) {
                      toast.error(err?.message || "Failed to upload image");
                    } finally {
                      setUploadingImage(false);
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Subcategories pill management */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subcategories</label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={subInput}
                onChange={(e) => setSubInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubcategory();
                  }
                }}
                placeholder="Type subcategory name and press Add (e.g. Smart TVs)"
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:border-indigo-600 bg-white"
              />
              <button
                type="button"
                onClick={handleAddSubcategory}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold"
              >
                Add Subcategory
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {formData.subcategories.map((sub) => (
                <span
                  key={sub}
                  className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-lg font-medium flex items-center gap-1.5"
                >
                  <span>{sub}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubcategory(sub)}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Display Order & Toggles */}
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <div className="flex items-center gap-2">
              <label className="font-semibold text-slate-700">Display Order:</label>
              <input
                type="number"
                min="1"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center bg-white"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isEnabled}
                onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                className="rounded text-indigo-600"
              />
              <span className="font-semibold text-slate-700">Enabled (Active)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.showOnHome}
                onChange={(e) => setFormData({ ...formData, showOnHome: e.target.checked })}
                className="rounded text-indigo-600"
              />
              <span className="font-semibold text-slate-700">Show on Homepage</span>
            </label>

            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingId(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700"
              >
                Save Category
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Categories Table */}
      <div className="p-5">
        {loading ? (
          <div className="py-8 text-center text-slate-400">Loading categories from database...</div>
        ) : categories.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            No categories defined. Click "New Category" above to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((cat, i) => (
              <div
                key={cat._id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 rounded-xl px-2 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-[10px]">
                    {cat.displayOrder || i + 1}
                  </span>
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{cat.name}</span>
                      {!cat.isEnabled && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500">
                          Disabled
                        </span>
                      )}
                      {cat.showOnHome && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700">
                          Home
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(cat.subcategories || []).map((s) => (
                        <span
                          key={typeof s === "string" ? s : s.name}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600"
                        >
                          {typeof s === "string" ? s : s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleEnable(cat)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                    title={cat.isEnabled ? "Disable Category" : "Enable Category"}
                  >
                    {cat.isEnabled ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleHome(cat)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                    title={cat.showOnHome ? "Hide from Homepage" : "Show on Homepage"}
                  >
                    <Home className={`w-3.5 h-3.5 ${cat.showOnHome ? "text-indigo-600" : "text-slate-400"}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartEdit(cat)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                    title="Edit Category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(cat._id)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-600"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
