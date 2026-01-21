"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface BulkInvitationFormProps {
  campaignId: string;
  userId: string;
  onSuccess?: () => void;
}

interface CandidateData {
  email: string;
  name?: string;
  phone?: string;
  resumeUrl?: string;
}

export default function BulkInvitationForm({
  campaignId,
  userId,
  onSuccess,
}: BulkInvitationFormProps) {
  const router = useRouter();
  const [candidates, setCandidates] = useState<CandidateData[]>([
    { email: "", name: "", phone: "" },
  ]);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<CandidateData[]>([]);
  const [mode, setMode] = useState<"manual" | "csv">("manual");
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add a new candidate row
  const addCandidateRow = () => {
    setCandidates([...candidates, { email: "", name: "", phone: "" }]);
  };

  // Remove a candidate row
  const removeCandidateRow = (index: number) => {
    if (candidates.length > 1) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  };

  // Update candidate data
  const updateCandidate = (
    index: number,
    field: keyof CandidateData,
    value: string
  ) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  // Parse CSV file
  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }

    setCsvFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter((line) => line.trim());

      if (lines.length < 2) {
        toast.error("CSV file must have at least a header and one data row");
        return;
      }

      // Parse header
      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      const emailIndex = headers.findIndex((h) =>
        ["email", "email address", "e-mail"].includes(h)
      );
      const nameIndex = headers.findIndex((h) =>
        ["name", "full name", "candidate name"].includes(h)
      );
      const phoneIndex = headers.findIndex((h) =>
        ["phone", "phone number", "mobile", "contact"].includes(h)
      );

      if (emailIndex === -1) {
        toast.error("CSV must have an 'email' column");
        return;
      }

      // Parse data rows
      const parsedData: CandidateData[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim());
        if (values[emailIndex]) {
          parsedData.push({
            email: values[emailIndex],
            name: nameIndex !== -1 ? values[nameIndex] : undefined,
            phone: phoneIndex !== -1 ? values[phoneIndex] : undefined,
          });
        }
      }

      setCsvData(parsedData);
      setShowPreview(true);
      toast.success(`Parsed ${parsedData.length} candidates from CSV`);
    };

    reader.readAsText(file);
  };

  // Validate candidates
  const validateCandidates = (data: CandidateData[]): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = data.filter((c) => !emailRegex.test(c.email));

    if (invalidEmails.length > 0) {
      toast.error(`${invalidEmails.length} invalid email addresses found`);
      return false;
    }

    // Check for duplicates
    const emails = data.map((c) => c.email.toLowerCase());
    const duplicates = emails.filter((e, i) => emails.indexOf(e) !== i);

    if (duplicates.length > 0) {
      toast.error(`Duplicate emails found: ${duplicates.join(", ")}`);
      return false;
    }

    return true;
  };

  // Send invitations
  const handleSendInvitations = async () => {
    const dataToSend = mode === "csv" ? csvData : candidates.filter((c) => c.email);

    if (dataToSend.length === 0) {
      toast.error("Please add at least one candidate");
      return;
    }

    if (!validateCandidates(dataToSend)) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/invitations/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          userId,
          candidates: dataToSend,
          sendImmediately: true,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(
          `Successfully sent ${dataToSend.length - (data.failedEmails?.length || 0)} invitations!`
        );
        
        if (data.failedEmails && data.failedEmails.length > 0) {
          toast.error(`Failed to send to: ${data.failedEmails.join(", ")}`);
        }

        // Reset form
        setCandidates([{ email: "", name: "", phone: "" }]);
        setCsvFile(null);
        setCsvData([]);
        setShowPreview(false);
        
        // Use callback if provided, otherwise navigate back to campaign details
        if (onSuccess) {
          onSuccess();
        } else {
          setTimeout(() => {
            router.push(`/campaigns/${campaignId}`);
          }, 1000);
        }
      } else {
        toast.error(data.error || "Failed to send invitations");
      }
    } catch (error) {
      console.error("Error sending invitations:", error);
      toast.error("Failed to send invitations");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-4 border-b border-white/10 pb-4">
        <button
          onClick={() => setMode("manual")}
          className={`px-4 py-2 rounded-full font-medium transition-all ${
            mode === "manual"
              ? "bg-primary-200 text-dark-100"
              : "bg-dark-200 text-gray-400 hover:bg-dark-100 hover:text-white"
          }`}
        >
          Manual Entry
        </button>
        <button
          onClick={() => setMode("csv")}
          className={`px-4 py-2 rounded-full font-medium transition-all ${
            mode === "csv"
              ? "bg-primary-200 text-dark-100"
              : "bg-dark-200 text-gray-400 hover:bg-dark-100 hover:text-white"
          }`}
        >
          CSV Upload
        </button>
      </div>

      {/* Manual Entry Mode */}
      {mode === "manual" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Add Candidates</h3>
            <Button onClick={addCandidateRow} variant="outline" size="sm" className="border-white/10 text-white hover:bg-dark-200">
              + Add Another
            </Button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {candidates.map((candidate, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border border-white/10 rounded-2xl dark-gradient"
              >
                <div>
                  <Label className="text-gray-400">Email *</Label>
                  <Input
                    type="email"
                    value={candidate.email}
                    onChange={(e) => updateCandidate(index, "email", e.target.value)}
                    placeholder="candidate@email.com"
                    required
                    className="bg-dark-200 border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Full Name</Label>
                  <Input
                    type="text"
                    value={candidate.name || ""}
                    onChange={(e) => updateCandidate(index, "name", e.target.value)}
                    placeholder="John Doe"
                    className="bg-dark-200 border-white/10 text-white"
                  />
                </div>
                <div>
                  <Label className="text-gray-400">Phone</Label>
                  <Input
                    type="tel"
                    value={candidate.phone || ""}
                    onChange={(e) => updateCandidate(index, "phone", e.target.value)}
                    placeholder="+1 234 567 8900"
                    className="bg-dark-200 border-white/10 text-white"
                  />
                </div>
                <div className="flex items-end">
                  {candidates.length > 1 && (
                    <Button
                      onClick={() => removeCandidateRow(index)}
                      variant="outline"
                      size="sm"
                      className="text-destructive-100 border-destructive-100/50 hover:bg-destructive-100/10"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CSV Upload Mode */}
      {mode === "csv" && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2 text-white">Upload CSV File</h3>
            <p className="text-sm text-gray-400 mb-4">
              CSV file should have columns: <strong className="text-white">email</strong> (required),{" "}
              <strong className="text-white">name</strong> (optional), <strong className="text-white">phone</strong> (optional)
            </p>

            <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center dark-gradient">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="hidden"
              />
              
              {csvFile ? (
                <div className="space-y-2">
                  <svg
                    className="mx-auto h-12 w-12 text-success-100"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-sm font-medium text-white">{csvFile.name}</p>
                  <p className="text-xs text-gray-400">
                    {csvData.length} candidates found
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    className="border-white/10 text-white hover:bg-dark-200"
                  >
                    Choose Different File
                  </Button>
                </div>
              ) : (
                <div>
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-gray-400">
                    Click to upload or drag and drop
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 btn-primary"
                  >
                    Select CSV File
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* CSV Preview */}
          {showPreview && csvData.length > 0 && (
            <div className="border border-white/10 rounded-2xl overflow-hidden dark-gradient">
              <div className="bg-dark-200/50 px-4 py-2 border-b border-white/10">
                <h4 className="font-medium text-white">Preview ({csvData.length} candidates)</h4>
              </div>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-dark-200/50 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-gray-400">Email</th>
                      <th className="px-4 py-2 text-left text-gray-400">Name</th>
                      <th className="px-4 py-2 text-left text-gray-400">Phone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {csvData.slice(0, 10).map((candidate, index) => (
                      <tr key={index} className="text-white">
                        <td className="px-4 py-2">{candidate.email}</td>
                        <td className="px-4 py-2">{candidate.name || "-"}</td>
                        <td className="px-4 py-2">{candidate.phone || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {csvData.length > 10 && (
                  <div className="px-4 py-2 bg-dark-200/50 text-sm text-gray-400 text-center">
                    ... and {csvData.length - 10} more
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Download Template */}
          <div className="bg-primary-200/10 border border-primary-200/30 rounded-2xl p-4">
            <p className="text-sm text-primary-200 mb-2">
              <strong>Need a template?</strong>
            </p>
            <p className="text-sm text-gray-400 mb-3">
              Download our CSV template to ensure correct formatting.
            </p>
            <button
              onClick={() => {
                const csv = "email,name,phone\ncandidate@example.com,John Doe,+1234567890";
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "candidate_template.csv";
                a.click();
              }}
              className="text-sm text-primary-200 hover:text-primary-100 underline"
            >
              Download Template CSV
            </button>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
        <Button
          onClick={handleSendInvitations}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Sending...
            </>
          ) : (
            <>Send Invitations ({mode === "csv" ? csvData.length : candidates.filter((c) => c.email).length})</>
          )}
        </Button>
      </div>
    </div>
  );
}
