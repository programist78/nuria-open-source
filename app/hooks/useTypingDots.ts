import { useState, useEffect } from "react";

export function useTypingDots(isTyping: boolean): string {
  const [dots, setDots] = useState("");

  useEffect(() => {
    if (!isTyping) {
      setDots("");
      return;
    }

    setDots(".");
    let count = 1;
    const interval = setInterval(() => {
      count = (count % 3) + 1;
      setDots(".".repeat(count));
    }, 500);

    return () => clearInterval(interval);
  }, [isTyping]);

  return dots;
}