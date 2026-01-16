import { useState, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { supabase } from "@/integrations/supabase/client";

// Configure PDF.js worker - use worker from public directory
pdfjsLib.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.mjs`;

interface ConvertedPage {
  pageNumber: number;
  imageDataUrl: string;
  thumbnail: string;
}

interface PDFDimensions {
  width: number;
  height: number;
  isLandscape: boolean;
}

interface PDFConverterResult {
  pages: ConvertedPage[];
  totalPages: number;
  dimensions: PDFDimensions;
}

export const usePDFConverter = () => {
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const convertPDFToImages = useCallback(
    async (file: File): Promise<PDFConverterResult | null> => {
      setConverting(true);
      setProgress(0);
      setError(null);

      try {
        // Load PDF
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const totalPages = pdf.numPages;

        // Get first page to detect dimensions
        const firstPage = await pdf.getPage(1);
        const firstPageViewport = firstPage.getViewport({ scale: 1 });
        const pdfWidth = firstPageViewport.width;
        const pdfHeight = firstPageViewport.height;
        const isLandscape = pdfWidth > pdfHeight;

        // Calculate optimal flipbook dimensions (max width: 700, max height: 900)
        const aspectRatio = pdfWidth / pdfHeight;
        let flipbookWidth: number;
        let flipbookHeight: number;

        if (isLandscape) {
          // For landscape, prioritize width
          flipbookWidth = Math.min(pdfWidth, 700);
          flipbookHeight = Math.round(flipbookWidth / aspectRatio);
          
          if (flipbookHeight > 500) {
            flipbookHeight = 500;
            flipbookWidth = Math.round(flipbookHeight * aspectRatio);
          }
        } else {
          // For portrait, prioritize height
          flipbookHeight = Math.min(pdfHeight, 600);
          flipbookWidth = Math.round(flipbookHeight * aspectRatio);
          
          if (flipbookWidth > 450) {
            flipbookWidth = 450;
            flipbookHeight = Math.round(flipbookWidth / aspectRatio);
          }
        }

        const pages: ConvertedPage[] = [];

        // Convert each page to image
        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
          const page = await pdf.getPage(pageNum);

          // Render full-size image
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Could not get canvas context");
          }

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({
            canvasContext: context,
            viewport: viewport,
          }).promise;

          const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);

          // Create thumbnail
          const thumbViewport = page.getViewport({ scale: 0.3 });
          const thumbCanvas = document.createElement("canvas");
          const thumbContext = thumbCanvas.getContext("2d");

          if (!thumbContext) {
            throw new Error("Could not get thumbnail canvas context");
          }

          thumbCanvas.width = thumbViewport.width;
          thumbCanvas.height = thumbViewport.height;

          await page.render({
            canvasContext: thumbContext,
            viewport: thumbViewport,
          }).promise;

          const thumbnail = thumbCanvas.toDataURL("image/jpeg", 0.7);

          pages.push({
            pageNumber: pageNum,
            imageDataUrl,
            thumbnail,
          });

          // Update progress
          setProgress(Math.round((pageNum / totalPages) * 100));
        }

        setConverting(false);
        return { 
          pages, 
          totalPages,
          dimensions: {
            width: flipbookWidth,
            height: flipbookHeight,
            isLandscape,
          }
        };
      } catch (err) {
        console.error("Error converting PDF:", err);
        setError(err instanceof Error ? err.message : "Failed to convert PDF");
        setConverting(false);
        return null;
      }
    },
    []
  );

  const dataURLtoBlob = (dataURL: string): Blob => {
    const arr = dataURL.split(",");
    const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  const uploadToStorage = useCallback(
    async (
      flipbookId: string,
      pages: ConvertedPage[]
    ): Promise<string[] | null> => {
      try {
        const uploadedUrls: string[] = [];

        for (const page of pages) {
          // Convert data URL to Blob
          const blob = dataURLtoBlob(page.imageDataUrl);
          const fileName = `${flipbookId}/page-${page.pageNumber}.jpg`;

          // Upload to Supabase storage
          const { data, error } = await supabase.storage
            .from("flipbook-images")
            .upload(fileName, blob, {
              contentType: "image/jpeg",
              cacheControl: "3600",
              upsert: false,
            });

          if (error) {
            console.error(`Error uploading page ${page.pageNumber}:`, error);
            throw error;
          }

          // Get public URL
          const {
            data: { publicUrl },
          } = supabase.storage.from("flipbook-images").getPublicUrl(fileName);

          uploadedUrls.push(publicUrl);

          // Also upload thumbnail
          const thumbBlob = dataURLtoBlob(page.thumbnail);
          const thumbFileName = `${flipbookId}/thumb-${page.pageNumber}.jpg`;

          await supabase.storage
            .from("flipbook-images")
            .upload(thumbFileName, thumbBlob, {
              contentType: "image/jpeg",
              cacheControl: "3600",
              upsert: false,
            });
        }

        return uploadedUrls;
      } catch (err) {
        console.error("Error uploading to storage:", err);
        setError(
          err instanceof Error ? err.message : "Failed to upload images"
        );
        return null;
      }
    },
    [dataURLtoBlob]
  );

  return {
    converting,
    progress,
    error,
    convertPDFToImages,
    uploadToStorage,
  };
};

export default usePDFConverter;
