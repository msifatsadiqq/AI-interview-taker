"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  companyId: string;
  userId: string;
  userName: string;
  filters?: {
    campaignIds?: string[];
    status?: string[];
    safeZone?: boolean;
    tags?: string[];
    minScore?: number;
    maxScore?: number;
    dateFrom?: string;
    dateTo?: string;
  };
  label?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

export default function ExportButton({
  companyId,
  userId,
  userName,
  filters = {},
  label = "Export to CSV",
  variant = "outline",
  size = "default",
}: Props) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/export/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId,
          userId,
          userName,
          filters,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || "Export failed");
        return;
      }

      // Download CSV file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `candidates-export-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success("Candidates exported successfully");
    } catch (error: any) {
      console.error("Export error:", error);
      toast.error("Failed to export candidates");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={loading}
      variant={variant}
      size={size}
      className="bg-white/5 border-white/10 text-white hover:bg-white/10"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Download className="w-4 h-4 mr-2" />
      )}
      {loading ? "Exporting..." : label}
    </Button>
  );
}
