import { createContext, useContext } from 'react';
import type { ApplicationGraph } from './createApplication';

/** Routes bind these APIs to narrow screen props; features never look them up. */
export const AppBindings=createContext<ApplicationGraph | null>(null);
export function useAppBindings() {
  const graph=useContext(AppBindings);
  if (!graph) throw new Error('Application bindings unavailable');
  return graph;
}
