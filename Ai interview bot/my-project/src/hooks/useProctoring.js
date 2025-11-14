import { useEffect, useRef } from "react";

export default function useProctoring(onWarn, onTerminate) {
  const warningsRef = useRef(0);

  useEffect(() => {
    function handleVisibility() {
      if (document.hidden) {
        warningsRef.current++;
        onWarn(warningsRef.current);
        if (warningsRef.current >= 3) {
          onTerminate();
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleVisibility);
    };
  }, []);
}
