import { apiRequest } from "./apiClient.js";

/**
 * Categories API
 */
export async function fetchCategories(siteId, includeDisabled = false) {
  if (!siteId) return [];
  try {
    const res = await apiRequest(`/api/categories?siteId=${encodeURIComponent(siteId)}${includeDisabled ? "&includeDisabled=true" : ""}`);
    if (res?.success && Array.isArray(res.categories)) {
      return res.categories;
    }
  } catch (err) {
    console.warn("[ecommerceApi] Protected fetchCategories failed, trying public endpoint:", err.message);
  }

  // Fallback to public endpoint
  try {
    const res = await apiRequest(`/api/public/categories/${encodeURIComponent(siteId)}`);
    if (res?.success && Array.isArray(res.categories)) {
      return res.categories;
    }
  } catch (err) {
    console.warn("[ecommerceApi] Public fetchCategories failed:", err.message);
  }
  return [];
}

export async function createCategory(siteId, categoryData) {
  return await apiRequest("/api/categories", {
    method: "POST",
    body: {
      siteId,
      ...categoryData,
    },
  });
}

export async function updateCategory(categoryId, updates) {
  return await apiRequest(`/api/categories/${encodeURIComponent(categoryId)}`, {
    method: "PATCH",
    body: updates,
  });
}

export async function deleteCategory(categoryId) {
  return await apiRequest(`/api/categories/${encodeURIComponent(categoryId)}`, {
    method: "DELETE",
  });
}

/**
 * Product Packages & Tiered Pricing System
 */
export async function fetchPackageStatus(siteId) {
  if (!siteId) return null;
  return await apiRequest(`/api/packages/status/${encodeURIComponent(siteId)}`);
}

export async function checkoutPackageUpgrade(siteId, targetTierOrLimit) {
  const body =
    typeof targetTierOrLimit === "object"
      ? targetTierOrLimit
      : typeof targetTierOrLimit === "number"
      ? { targetLimit: targetTierOrLimit }
      : { targetTier: targetTierOrLimit };

  return await apiRequest(`/api/packages/checkout/${encodeURIComponent(siteId)}`, {
    method: "POST",
    body,
  });
}

export async function verifyPackagePayment(siteId, { transactionId, paymentMethod = "online", paymentReference, status = "success" }) {
  return await apiRequest(`/api/packages/verify/${encodeURIComponent(siteId)}`, {
    method: "POST",
    body: {
      transactionId,
      paymentMethod,
      paymentReference,
      status,
    },
  });
}

/**
 * Products CRUD API
 */
export async function fetchProducts({ siteId, category, subcategory, status, q, promotion }) {
  if (!siteId) return [];
  const params = new URLSearchParams();
  params.set("siteId", siteId);
  if (category) params.set("category", category);
  if (subcategory) params.set("subcategory", subcategory);
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (promotion) params.set("promotion", promotion);

  try {
    const res = await apiRequest(`/api/products?${params.toString()}`);
    if (res?.success && Array.isArray(res.products)) {
      return res.products;
    }
  } catch (err) {
    console.warn("[ecommerceApi] Protected fetchProducts failed, trying public endpoint:", err.message);
  }

  // Fallback to public storefront products
  try {
    const publicParams = new URLSearchParams();
    if (category) publicParams.set("category", category);
    if (subcategory) publicParams.set("subcategory", subcategory);
    if (promotion) publicParams.set("promotion", promotion);
    const res = await apiRequest(`/api/public/products/${encodeURIComponent(siteId)}?${publicParams.toString()}`);
    if (res?.success && Array.isArray(res.products)) {
      return res.products;
    }
  } catch (err) {
    console.warn("[ecommerceApi] Public fetchProducts failed:", err.message);
  }
  return [];
}

export async function createProduct(siteId, productData) {
  return await apiRequest("/api/products", {
    method: "POST",
    body: {
      siteId,
      ...productData,
    },
  });
}

export async function bulkCreateProducts(siteId, products) {
  return await apiRequest("/api/products/bulk", {
    method: "POST",
    body: {
      siteId,
      products,
    },
  });
}

export async function uploadImageFile(file, kind = "image") {
  if (!file) throw new Error("No file selected");
  const formData = new FormData();
  formData.append("image", file);
  formData.append("kind", kind);
  formData.append("name", file.name || "product-image");

  try {
    const res = await apiRequest("/api/uploads", {
      method: "POST",
      body: formData,
    });
    if (res?.success && res.file?.url) {
      return res.file.url;
    }
  } catch (err) {
    console.warn("[ecommerceApi] /api/uploads failed, falling back to local data URL:", err?.message);
  }

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => resolve(String(evt.target?.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

export async function updateProduct(productId, updates) {
  return await apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    body: updates,
  });
}

export async function deleteProduct(productId) {
  return await apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

