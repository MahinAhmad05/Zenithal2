import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

type UsePersistedStateReturn<T> = [T, React.Dispatch<React.SetStateAction<T>>, boolean];

export function usePersistedState<T>(
  storageKey: string,
  initialValue: T
): UsePersistedStateReturn<T> {
  const [state, setState] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  // initialValue is only needed on the first load, so a ref keeps it out of the effect's dependencies
  const initialValueRef = useRef(initialValue);

  // Load data from AsyncStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(storageKey);
        
        if (storedValue !== null) {
          // Data exists in storage: parse and use it
          const parsed = JSON.parse(storedValue) as T;
          setState(parsed);
        } else {
          // No data in storage: save initialValue
          await AsyncStorage.setItem(storageKey, JSON.stringify(initialValueRef.current));
        }
      } catch (error) {
        console.error(`Error loading data for key "${storageKey}":`, error);
        // On error: keep initialValue (the app is still usable)
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [storageKey]); // Run only on mount or when storageKey changes

  // Save to AsyncStorage every time state changes
  useEffect(() => {
    // Skip until the first load is done (see loadData)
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