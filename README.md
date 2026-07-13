# TRTI Frontend

This is the frontend dashboard for the **TRTI (Transforming Raw Telemetry into Infrastructure)** project. It provides a visual interface for uploading telemetry data, defining spatial terminals, and inspecting the trajectory refinement pipeline stages (Medoid extraction, RDP simplification, and OSRM map-matching).

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Map Visualization**: Folium (rendered via Iframe)
- **UI Components**: Shadcn UI / Radix UI
- **Icons**: Lucide React

## Setup & Running

1. **Install dependencies**:
```bash
   npm install
   # or
   pnpm install
```

2. Run the development server:

```bash
  npm run dev
  # or
  pnpm run dev
```

3. Backend Connection:

Ensure the TRTI-backend is running on http://localhost:8000. The frontend is pre-configured to communicate with this local API for data processing and map generation.

## Features

- Telemetry Upload: Drag-and-drop support for Parquet and CSV/GZIP files.
- Terminal Selection: Interactive map-based picker to define start/end terminals.
- Pipeline Visualization: Step-by-step progress tracking for the refinement algorithms.
- Map Viewer: Embedded interactive maps showing Raw, Medoid, RDP, and Matched routes.

## Configuration

- Vite Alias: Configured with @/ pointing to the src/ directory.
- Tailwind: PostCSS and Tailwind configuration are managed via tailwindcss v4 for optimized builds.

## License

This project is licensed under the MIT License - see the LICENSE file for details.