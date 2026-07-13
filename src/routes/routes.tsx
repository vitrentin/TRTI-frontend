import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { TrajectoryProvider } from "@/contexts/TrajectoryContext";
import DashboardLayout from "@/pages/DashboardLayout";

import ImportStep from "@/pages/ImportStep";
import TerminalStep from "@/pages/TerminalStep";
import MedoidStep from "@/pages/MedoidStep";
import RdpStep from "@/pages/RdpStep";
import OsrmStep from "@/pages/OsrmStep";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <TrajectoryProvider>
        <DashboardLayout />
      </TrajectoryProvider>
    ),
    children: [
      { index: true, element: <Navigate to="/step/1" replace /> },
      { path: "step/1", element: <ImportStep /> },
      { path: "step/2", element: <TerminalStep /> },
      { path: "step/3", element: <MedoidStep /> },
      { path: "step/4", element: <RdpStep /> },
      { path: "step/5", element: <OsrmStep /> },
    ],
  },
]);