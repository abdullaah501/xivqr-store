import axios from "axios";

// Create an Axios instance
const api = axios.create({
  baseURL: "/api", // All API routes are in `/app/api/` in Next.js App Router
  timeout: 10000, // 10 seconds timeout
  withCredentials: true, // Allow sending cookies across domains if needed
});

/**
 * REQUEST INTERCEPTOR
 * Attach auth token to every outgoing request (if available)
 */
// apiClient.interceptors.request.use(
//   (config) => {
//     // Optional: Add auth token from cookies or localStorage
//     const accessToken = getAccessToken();

//     if (accessToken) {
//       config.headers["Authorization"] = `Bearer ${accessToken}`;
//     }

//     return config;
//   },
//   (error) => {
//     // Handle request errors
//     return Promise.reject(error);
//   }
// );

/**
 * RESPONSE INTERCEPTOR
 * Handle global responses and errors (e.g., refresh token logic)
 */
// apiClient.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     // Example: Auto-refresh token if 401 is received
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         const response = await axios.get("/api/auth/refresh");
//         const newToken = response.data.accessToken;

//         // Optionally update cookie or localStorage here

//         // Retry the original request with the new token
//         originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
//         return apiClient(originalRequest);
//       } catch (refreshError) {
//         // Redirect to login if refresh fails
//         if (typeof window !== "undefined") {
//           window.location.href = "/login";
//         }
//         return Promise.reject(refreshError);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

/**
 * Helper to get access token from cookies
 */
// function getAccessToken() {
//   if (typeof document === "undefined") return null; // prevent server execution

//   const cookieString = document.cookie;
//   const cookies = cookieString.split("; ").reduce((acc, cookie) => {
//     const [key, value] = cookie.split("=");
//     acc[key] = value;
//     return acc;
//   }, {});

//   return cookies["access_token"] || null;
// }

export default api;