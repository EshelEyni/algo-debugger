import { createContext, useContext } from 'react';
import { LANGUAGES, type LanguageTools } from '../engine/language';

/** The tools of the language that is open. Every panel reads it, so values and expressions match the code. */
export const LanguageContext = createContext<LanguageTools>(LANGUAGES.javascript);
export const useLanguage = () => useContext(LanguageContext);
