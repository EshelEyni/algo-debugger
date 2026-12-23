import { createContext, useContext } from 'react';

/** A trial: the problems (by title) whose step texts show a nested array as rows. The others keep one line. */
const TRIAL = ['Valid Sudoku'];
export const hasNestedRows = (title: string) => TRIAL.includes(title);

/** Whether the open problem is in the trial. */
export const NestedRowsContext = createContext(false);
export const useNestedRows = () => useContext(NestedRowsContext);
