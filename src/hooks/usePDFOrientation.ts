import { useCallback } from "react";

interface PDFDimensions {
  width: number;
  height: number;
  isLandscape: boolean;
}

export const usePDFOrientation = () => {
  const detectOrientation = useCallback(
    async (file: File): Promise<PDFDimensions | null> => {
      try {
        // Dynamically import PDF.js
        const pdfjsLib = await import("pdfjs-dist");

        // Load PDF
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        // Get first page to determine dimensions
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1 });

        const width = viewport.width;
        const height = viewport.height;
        const isLandscape = width > height;

        return {
          width,
          height,
          isLandscape,
        };
      } catch (error) {
        console.error("Error detecting PDF orientation:", error);
        return null;
      }
    },
    []
  );

  const getFlipbookDimensions = useCallback(
    (pdfDimensions: PDFDimensions, maxWidth: number = 700, maxHeight: number = 900) => {
      const { width, height, isLandscape } = pdfDimensions;

      // Calculate aspect ratio
      const aspectRatio = width / height;

      let flipbookWidth: number;
      let flipbookHeight: number;

      if (isLandscape) {
        // For landscape, width is the limiting factor
        flipbookWidth = Math.min(width, maxWidth);
        flipbookHeight = flipbookWidth / aspectRatio;

        // Ensure height doesn't exceed max
        if (flipbookHeight > maxHeight) {
          flipbookHeight = maxHeight;
          flipbookWidth = flipbookHeight * aspectRatio;
        }
      } else {
        // For portrait, height is the limiting factor
        flipbookHeight = Math.min(height, maxHeight);
        flipbookWidth = flipbookHeight * aspectRatio;

        // Ensure width doesn't exceed max
        if (flipbookWidth > maxWidth) {
          flipbookWidth = maxWidth;
          flipbookHeight = flipbookWidth / aspectRatio;
        }
      }

      return {
        width: Math.round(flipbookWidth),
        height: Math.round(flipbookHeight),
        isLandscape,
      };
    },
    []
  );

  return {
    detectOrientation,
    getFlipbookDimensions,
  };
};

export default usePDFOrientation;
