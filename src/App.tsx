import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/routes/routes';

/**
 * Main application component that injects the routing configuration.
 * * @returns React element containing the RouterProvider.
 */
export default function App(): React.JSX.Element {
  return <RouterProvider router={router} />;
}