
import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Loader2,
  FolderOpen,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";

interface ItemCategory {
  id: number;
  categoryName: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

interface Props {
  token: string | null;
  API_BASE_URL: string;
}

export default function ItemCategoryManagement({
  token,
  API_BASE_URL,
}: Props) {
  const [categories, setCategories] = useState<ItemCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<ItemCategory | null>(null);
  const [deleteCategory, setDeleteCategory] =
    useState<ItemCategory | null>(null);

  const [categoryName, setCategoryName] = useState("");

  // Change this if your controller has a different route prefix.
  const API_URL = `${API_BASE_URL.replace(/\/$/, "")}/api/SellerAuction`;

  const getHeaders = () => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  // Handle response errors from ASP.NET Core
  const parseResponse = async <T,>(
    response: Response
  ): Promise<ApiResponse<T>> => {
    const text = await response.text();
    let result: any = {};

    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(text || "Unexpected server response.");
    }

    if (!response.ok || result.success === false) {
      const validationError = result.errors
        ? Object.values(result.errors).flat()[0]
        : null;

      throw new Error(
        String(
          validationError ||
            result.message ||
            result.title ||
            "Something went wrong."
        )
      );
    }

    return result as ApiResponse<T>;
  };

  // GET ALL CATEGORIES
  const fetchCategories = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/getAllItemCategory`,
        {
          headers: getHeaders(),
        }
      );

      // Your backend returns BadRequest if no categories exist.
      if (response.status === 400) {
        const result = await response.json();

        if (
          result.message === "No item categories found"
        ) {
          setCategories([]);
          return;
        }
      }

      const result = await parseResponse<ItemCategory[]>(
        response
      );

      setCategories(result.data ?? []);
    } catch (error: any) {
      toast.error(error.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [API_URL, token]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // OPEN CREATE MODAL
  const handleCreate = () => {
    setEditingCategory(null);
    setCategoryName("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (category: ItemCategory) => {
    setEditingCategory(category);
    setCategoryName(category.categoryName);
    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setCategoryName("");
  };

  // CREATE OR EDIT CATEGORY
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      toast.error("Category name is required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        id: editingCategory?.id ?? 0,
        categoryName: trimmedName,
      };

      const response = await fetch(
        `${API_URL}/createeditItemCategory`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const result = await parseResponse<string>(response);

      toast.success(
        result.message ||
          (editingCategory
            ? "Category updated successfully!"
            : "Category created successfully!")
      );

      setShowModal(false);
      setEditingCategory(null);
      setCategoryName("");

      await fetchCategories();
    } catch (error: any) {
      toast.error(error.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE CATEGORY
  const handleDelete = async () => {
    if (!deleteCategory) return;

    setDeleting(true);

    try {
      const response = await fetch(
        `${API_URL}/deleteItemCategory/${deleteCategory.id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await parseResponse<string>(response);

      toast.success(
        result.message || "Category deleted successfully!"
      );

      setDeleteCategory(null);
      await fetchCategories();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete category.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.categoryName
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Item Categories
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Create, edit and manage auction item categories.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-100"
        >
          <Plus size={20} />
          Add Category
        </button>
      </div>

      {/* CATEGORY SUMMARY */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
          <FolderOpen size={30} />
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-widest text-gray-400">
            Total Categories
          </p>
          <h2 className="text-3xl font-black text-gray-900">
            {categories.length}
          </h2>
        </div>
      </div>

      {/* CATEGORY LIST */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              All Categories
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Manage your auction categories.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-11 pr-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full"
              />
            </div>

            <button
              onClick={fetchCategories}
              disabled={loading}
              title="Refresh categories"
              className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-600 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2
              size={38}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <FolderOpen size={45} className="mb-4" />
            <p className="font-bold text-gray-600">
              No categories found
            </p>
            <p className="text-xs mt-1">
              {search
                ? "Try another search."
                : "Create your first category."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-black uppercase text-gray-400">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-black uppercase text-gray-400">
                    Category Name
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-black uppercase text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-gray-50 transition-all"
                  >
                    <td className="px-6 py-5 text-sm text-gray-500">
                      #{category.id}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                          <FolderOpen size={20} />
                        </div>
                        <span className="font-bold text-gray-800">
                          {category.categoryName}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="p-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-all"
                          title="Edit category"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => setDeleteCategory(category)}
                          className="p-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-all"
                          title="Delete category"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-gray-900">
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  {editingCategory
                    ? "Update category information."
                    : "Create a new auction item category."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-500 disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">
                  Category Name
                </label>

                <input
                  type="text"
                  placeholder="Enter category name"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  maxLength={100}
                  required
                  autoFocus
                  className="w-full px-4 py-4 rounded-2xl border-2 border-gray-100 outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-all text-sm font-bold text-gray-700"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !categoryName.trim()}
                  className="flex-1 flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <CheckCircle size={18} />
                  )}

                  {editingCategory ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteCategory && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 text-center">
            <div className="w-16 h-16 mx-auto bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-5">
              <AlertTriangle size={30} />
            </div>

            <h3 className="text-xl font-black text-gray-900">
              Delete Category?
            </h3>

            <p className="text-sm text-gray-500 mt-3">
              Are you sure you want to delete{" "}
              <span className="font-bold text-gray-800">
                {deleteCategory.categoryName}
              </span>
              ?
            </p>

            <p className="text-xs text-red-500 mt-2">
              This action cannot be undone.
            </p>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setDeleteCategory(null)}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl border border-gray-200 font-bold text-gray-600 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 flex justify-center items-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Trash2 size={18} />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
