"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Auth error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <div className="text-center space-y-4 max-w-md">
        <h2 className="text-2xl font-bold">Authentication Error</h2>
        <p className="text-muted-foreground">
          There was a problem with authentication. Please try again.
        </p>
        {error.message && (
          <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 p-3 rounded-lg">
            {error.message}
          </p>
        )}
        <div className="flex gap-2 justify-center">
          <Button onClick={() => reset()}>Try again</Button>
          <Button variant="outline" onClick={() => (window.location.href = "/sign-in")}>
            Sign in
          </Button>
        </div>
      </div>
    </div>
  );
}
