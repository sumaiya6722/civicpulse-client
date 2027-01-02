
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";



export const apiFetch = async (endpoint, options = {}) => {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);

  // FormData sets its own Content-Type, including the multipart boundary.
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const url = `${API_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });

  // Read the response safely, whether it contains JSON, text, or nothing.
  const responseText = await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(
      `${url}:${data?.message || `Request failed with status ${response.status}`}`
    );
  }

  return data;
};
