import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import DashBoardPage from "./pages/dashboard/index.tsx";
import { AppProvider } from "./context/index.tsx";

const router = createBrowserRouter(
  createRoutesFromElements(<Route path="/" element={<DashBoardPage />} />)
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>
);
