const API_BASE = "/api";

function getHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function request(method, path, body) {
  const opts = {
    method,
    headers: getHeaders(),
  };
  if (body) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

// Auth
export const register = (email, password, name) =>
  request("POST", "/auth/register", { email, password, name });

export const login = (email, password) =>
  request("POST", "/auth/login", { email, password });

export const getMe = () => request("GET", "/auth/me");

// Children
export const getChildren = () => request("GET", "/children");

export const createChild = (data) => request("POST", "/children", data);

export const getChild = (id) => request("GET", `/children/${id}`);

export const updateChild = (id, data) => request("PUT", `/children/${id}`, data);

export const deleteChild = (id) => request("DELETE", `/children/${id}`);

// Milestones
export const getMilestones = (childId) =>
  request("GET", `/children/${childId}/milestones`);

export const createMilestone = (childId, data) =>
  request("POST", `/children/${childId}/milestones`, data);

export const generateMilestones = (childId) =>
  request("POST", `/children/${childId}/milestones/generate`);

export const updateMilestone = (id, data) =>
  request("PUT", `/milestones/${id}`, data);

// Photos
export const getPhotos = (params) => {
  const query = new URLSearchParams(params).toString();
  return request("GET", `/photos${query ? `?${query}` : ""}`);
};

export const uploadPhoto = (data) => request("POST", "/photos", data);

export const updatePhoto = (id, data) => request("PUT", `/photos/${id}`, data);

export const deletePhoto = (id) => request("DELETE", `/photos/${id}`);

// Books
export const getBooks = () => request("GET", "/books");

export const createBook = (data) => request("POST", "/books", data);

export const getBook = (id) => request("GET", `/books/${id}`);

export const updateBook = (id, data) => request("PUT", `/books/${id}`, data);

export const deleteBook = (id) => request("DELETE", `/books/${id}`);

export const reorderBook = (id) => request("POST", `/books/${id}/reorder`);

// Pages
export const getPages = (bookId) => request("GET", `/books/${bookId}/pages`);

export const createPage = (bookId, data) =>
  request("POST", `/books/${bookId}/pages`, data);

export const updatePage = (id, data) => request("PUT", `/pages/${id}`, data);

export const deletePage = (id) => request("DELETE", `/pages/${id}`);

// Shares
export const createShareLink = (bookId, data) =>
  request("POST", `/books/${bookId}/share`, data);

export const getShareLinks = (bookId) =>
  request("GET", `/books/${bookId}/shares`);

export const revokeShareLink = (id) =>
  request("DELETE", `/books/shares/${id}`);

export const getSharedBook = (token) =>
  request("GET", `/shared/${token}`);

// AI
export const curatePhotos = (childId) =>
  request("POST", "/ai/curate", { childId });

export const suggestLayout = (bookId) =>
  request("POST", "/ai/suggest-layout", { bookId });