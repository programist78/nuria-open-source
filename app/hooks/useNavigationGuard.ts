import { useRef, useCallback } from "react";

export function useNavigationGuard<T extends (...args: any[]) => any>(
  fn: T
): T {
  const isNavigatingRef = useRef(false);
  const fnRef = useRef(fn);

  // Оновлюємо посилання на функцію при кожній зміні
  fnRef.current = fn;

  return useCallback(
    ((...args: Parameters<T>) => {
      if (isNavigatingRef.current) {
        return;
      }

      isNavigatingRef.current = true;
      try {
        const result = fnRef.current(...args);

        // Якщо функція повертає Promise, скидаємо прапорець після завершення
        if (result instanceof Promise) {
          result.finally(() => {
            // Затримка для запобігання миттєвому повторному кліку
            setTimeout(() => {
              isNavigatingRef.current = false;
            }, 500);
          });
        } else {
          // Для синхронних функцій скидаємо прапорець через невелику затримку
          setTimeout(() => {
            isNavigatingRef.current = false;
          }, 500);
        }

        return result;
      } catch (error) {
        // У разі помилки також скидаємо прапорець
        isNavigatingRef.current = false;
        throw error;
      }
    }) as T,
    []
  );
}
