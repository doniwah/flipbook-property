import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface FlipbookData {
  id: string;
  title: string;
  slug: string;
}

interface FlipbookDimensions {
  width: number;
  height: number;
  isLandscape: boolean;
}

export const useFlipbookUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSlug = (title: string): string => {
    return `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now()}`;
  };

  const createFlipbook = useCallback(
    async (
      title: string,
      totalPages: number,
      pageUrls: string[],
      dimensions?: FlipbookDimensions
    ): Promise<FlipbookData | null> => {
      setUploading(true);
      setError(null);

      try {
        const slug = generateSlug(title);

        // Create flipbook record
        const { data: flipbook, error: flipbookError } = await supabase
          .from("flipbooks")
          .insert({
            title,
            slug,
            total_pages: totalPages,
            width: dimensions?.width || 450,
            height: dimensions?.height || 600,
            is_landscape: dimensions?.isLandscape || false,
          })
          .select()
          .single();

        if (flipbookError) {
          throw flipbookError;
        }

        // Create page records
        const pageRecords = pageUrls.map((url, index) => {
          const pageNumber = index + 1;
          const thumbnailUrl = url.replace(
            `/page-${pageNumber}.jpg`,
            `/thumb-${pageNumber}.jpg`
          );

          return {
            flipbook_id: flipbook.id,
            page_number: pageNumber,
            image_url: url,
            thumbnail_url: thumbnailUrl,
          };
        });

        const { error: pagesError } = await supabase
          .from("flipbook_pages")
          .insert(pageRecords);

        if (pagesError) {
          throw pagesError;
        }

        setUploading(false);
        return flipbook;
      } catch (err) {
        console.error("Error creating flipbook:", err);
        setError(
          err instanceof Error ? err.message : "Failed to create flipbook"
        );
        setUploading(false);
        return null;
      }
    },
    []
  );

  const getShareableLink = (slug: string): string => {
    return `${window.location.origin}/view/${slug}`;
  };

  const deleteFlipbook = useCallback(async (id: string, slug: string) => {
    try {
      // Delete from database (cascade will handle pages)
      const { error: dbError } = await supabase
        .from("flipbooks")
        .delete()
        .eq("id", id);

      if (dbError) {
        throw dbError;
      }

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("flipbook-images")
        .remove([`${id}/`]);

      if (storageError) {
        console.error("Error deleting storage:", storageError);
        // Don't throw, as database deletion succeeded
      }

      return true;
    } catch (err) {
      console.error("Error deleting flipbook:", err);
      setError(err instanceof Error ? err.message : "Failed to delete flipbook");
      return false;
    }
  }, []);

  return {
    uploading,
    error,
    createFlipbook,
    getShareableLink,
    deleteFlipbook,
  };
};

export default useFlipbookUpload;
