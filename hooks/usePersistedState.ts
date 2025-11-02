import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

type UsePersistedStateReturn<T> = [T, React.Dispatch<React.SetStateAction<T>>, boolean];

export function usePersistedState<T>(
  storageKey: string,
  initialValue: T
): UsePersistedStateReturn<T> {
  const [state, setState] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);

  // Load data fra AsyncStorage ved mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(storageKey);
        
        if (storedValue !== null) {
          // Data finnes i storage - parse og bruk den
          const parsed = JSON.parse(storedValue) as T;
          setState(parsed);
        } else {
          // Ingen data i storage - lagre initialValue
          await AsyncStorage.setItem(storageKey, JSON.stringify(initialValue));
        }
      } catch (error) {
        console.error(`Error loading data for key "${storageKey}":`, error);
        // Ved feil: bruk initialValue (app fortsatt brukbar)
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [storageKey]); // Kun kjør ved mount eller hvis storageKey endres

  // Lagre til AsyncStorage hver gang state endres
  useEffect(() => {
    // Skip første render (data lastes i loadData)
    if (isLoading) return;

    const saveData = async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(state));
      } catch (error) {
        console.error(`Error saving data for key "${storageKey}":`, error);
      }
    };

    saveData();
  }, [state, storageKey, isLoading]);

  return [state, setState, isLoading];
}