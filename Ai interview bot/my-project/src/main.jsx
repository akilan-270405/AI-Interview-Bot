import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
const App = React.lazy(() => import("./App.jsx"));
import "./index.css";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

// ✅ Enable React Router v7 flags to silence warnings
import { UNSAFE_DataRouterContext } from "react-router-dom";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Suspense fallback={<div style={{ padding: 24 }}>Loading...</div>}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </BrowserRouter>
    </Suspense>
  </ErrorBoundary>
);
