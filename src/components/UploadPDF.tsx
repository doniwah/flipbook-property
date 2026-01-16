import { useState, useCallback } from "react";
import { Upload, FileText, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePDFConverter } from "@/hooks/usePDFConverter";
import { useFlipbookUpload } from "@/hooks/useFlipbookUpload";
import { toast } from "sonner";

interface UploadPDFProps {
  onUploadComplete?: (slug: string) => void;
}

const UploadPDF = ({ onUploadComplete }: UploadPDFProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "converting" | "uploading" | "success" | "error"
  >("idle");

  const { converting, progress, error: convertError, convertPDFToImages, uploadToStorage } = usePDFConverter();
  const { uploading, error: uploadError, createFlipbook, getShareableLink } = useFlipbookUpload();

  const handleFileSelect = (file: File) => {
    if (file.type === "application/pdf") {
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(".pdf", ""));
      }
      setUploadStatus("idle");
    } else {
      toast.error("Please select a PDF file");
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      toast.error("Please provide a file and title");
      return;
    }

    try {
      // Step 1: Convert PDF to images
      setUploadStatus("converting");
      const result = await convertPDFToImages(selectedFile);

      if (!result || convertError) {
        throw new Error(convertError || "Failed to convert PDF");
      }

      // Step 2: Create temporary flipbook ID
      const tempId = crypto.randomUUID();

      // Step 3: Upload images to storage
      setUploadStatus("uploading");
      const uploadedUrls = await uploadToStorage(tempId, result.pages);

      if (!uploadedUrls) {
        throw new Error("Failed to upload images");
      }

      // Step 4: Create flipbook record with dimensions
      const flipbook = await createFlipbook(
        title, 
        result.totalPages, 
        uploadedUrls,
        result.dimensions
      );

      if (!flipbook || uploadError) {
        throw new Error(uploadError || "Failed to create flipbook");
      }

      // Success!
      setUploadStatus("success");
      const shareableLink = getShareableLink(flipbook.slug);
      
      toast.success("Flipbook created successfully!", {
        description: "Your flipbook is ready to share",
        action: {
          label: "Copy Link",
          onClick: () => {
            navigator.clipboard.writeText(shareableLink);
            toast.success("Link copied to clipboard!");
          },
        },
      });

      if (onUploadComplete) {
        onUploadComplete(flipbook.slug);
      }

      // Reset form
      setTimeout(() => {
        setSelectedFile(null);
        setTitle("");
        setUploadStatus("idle");
      }, 3000);
    } catch (err) {
      console.error("Upload error:", err);
      setUploadStatus("error");
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Upload PDF Document</CardTitle>
        <CardDescription>
          Convert your PDF into an interactive flipbook with shareable link
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {selectedFile ? (
            <div className="space-y-4">
              <FileText className="w-16 h-16 mx-auto text-primary" />
              <div>
                <p className="font-medium">{selectedFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedFile(null);
                  setUploadStatus("idle");
                }}
                disabled={uploading || converting}
              >
                Change File
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="w-16 h-16 mx-auto text-muted-foreground" />
              <div>
                <p className="text-lg font-medium">Drop your PDF here</p>
                <p className="text-sm text-muted-foreground">or click to browse</p>
              </div>
              <Input
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
                className="max-w-xs mx-auto"
              />
            </div>
          )}
        </div>

        {/* Title Input */}
        <div className="space-y-2">
          <Label htmlFor="title">Flipbook Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title for your flipbook"
            disabled={uploading || converting}
          />
        </div>

        {/* Progress */}
        {(converting || uploading) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {converting ? "Converting PDF..." : "Uploading images..."}
              </span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Status Messages */}
        {uploadStatus === "success" && (
          <div className="flex items-center gap-2 p-4 bg-green-500/10 text-green-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">Upload successful!</span>
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-600 rounded-lg">
            <XCircle className="w-5 h-5" />
            <span className="font-medium">Upload failed. Please try again.</span>
          </div>
        )}

        {/* Upload Button */}
        <Button
          onClick={handleUpload}
          disabled={!selectedFile || !title.trim() || uploading || converting}
          className="w-full"
          size="lg"
        >
          {converting || uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {converting ? "Converting..." : "Uploading..."}
            </>
          ) : (
            "Create Flipbook"
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default UploadPDF;
