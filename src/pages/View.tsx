import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, AlertCircle, Home } from "lucide-react";
import FlipbookViewer from "@/components/FlipbookViewer";
import { Button } from "@/components/ui/button";
import { useFlipbookQueries } from "@/hooks/useFlipbookQueries";

const View = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flipbookData, setFlipbookData] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);

  const { getFlipbookBySlug } = useFlipbookQueries();

  useEffect(() => {
    const loadFlipbook = async () => {
      if (!slug) {
        setError("No flipbook slug provided");
        setLoading(false);
        return;
      }

      try {
        const { flipbook, pages: flipbookPages } = await getFlipbookBySlug(slug);

        if (!flipbook) {
          setError("Flipbook not found");
          setLoading(false);
          return;
        }

        setFlipbookData(flipbook);
        
        // Convert pages to format expected by FlipbookViewer
        const formattedPages = flipbookPages.map((page) => ({
          id: page.page_number,
          type: page.page_number === 1 ? "cover" : 
                page.page_number === flipbookPages.length ? "back-cover" : "content",
          content: (
            <div className="h-full w-full bg-white flex items-center justify-center overflow-hidden">
              <img
                src={page.image_url}
                alt={`Page ${page.page_number}`}
                className="w-full h-full object-contain"
              />
            </div>
          ),
        }));

        setPages(formattedPages);
        setLoading(false);
      } catch (err) {
        console.error("Error loading flipbook:", err);
        setError("Failed to load flipbook");
        setLoading(false);
      }
    };

    loadFlipbook();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-lg text-muted-foreground">Loading flipbook...</p>
        </div>
      </div>
    );
  }

  if (error || !flipbookData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto text-destructive" />
          <h1 className="text-2xl font-bold">Flipbook Not Found</h1>
          <p className="text-muted-foreground">
            {error || "The flipbook you're looking for doesn't exist or has been removed."}
          </p>
          <Button onClick={() => navigate("/")} size="lg">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <FlipbookViewer
      title={flipbookData.title}
      pages={pages}
      width={flipbookData.width || 450}
      height={flipbookData.height || 600}
    />
  );
};

export default View;
