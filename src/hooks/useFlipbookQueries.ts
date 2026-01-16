import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Flipbook = Database["public"]["Tables"]["flipbooks"]["Row"];
type FlipbookPage = Database["public"]["Tables"]["flipbook_pages"]["Row"];

export const useFlipbookQueries = () => {
  const getFlipbookBySlug = useCallback(
    async (slug: string): Promise<{
      flipbook: Flipbook | null;
      pages: FlipbookPage[];
    }> => {
      try {
        // Get flipbook
        const { data: flipbook, error: flipbookError } = await supabase
          .from("flipbooks")
          .select("*")
          .eq("slug", slug)
          .single();

        if (flipbookError) {
          throw flipbookError;
        }

        if (!flipbook) {
          return { flipbook: null, pages: [] };
        }

        // Get pages
        const { data: pages, error: pagesError } = await supabase
          .from("flipbook_pages")
          .select("*")
          .eq("flipbook_id", flipbook.id)
          .order("page_number", { ascending: true });

        if (pagesError) {
          throw pagesError;
        }

        return { flipbook, pages: pages || [] };
      } catch (err) {
        console.error("Error fetching flipbook:", err);
        return { flipbook: null, pages: [] };
      }
    },
    []
  );

  const getAllFlipbooks = useCallback(async (): Promise<Flipbook[]> => {
    try {
      const { data, error } = await supabase
        .from("flipbooks")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (err) {
      console.error("Error fetching flipbooks:", err);
      return [];
    }
  }, []);

  return {
    getFlipbookBySlug,
    getAllFlipbooks,
  };
};

export default useFlipbookQueries;
