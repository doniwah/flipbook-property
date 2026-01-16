import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, Share2, Trash2, ExternalLink, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import UploadPDF from "@/components/UploadPDF";
import { useFlipbookQueries } from "@/hooks/useFlipbookQueries";
import { useFlipbookUpload } from "@/hooks/useFlipbookUpload";

const Upload = () => {
  const [showUpload, setShowUpload] = useState(false);
  const [flipbooks, setFlipbooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { getAllFlipbooks } = useFlipbookQueries();
  const { getShareableLink, deleteFlipbook } = useFlipbookUpload();

  const loadFlipbooks = async () => {
    setLoading(true);
    const data = await getAllFlipbooks();
    setFlipbooks(data);
    setLoading(false);
  };

  useEffect(() => {
    loadFlipbooks();
  }, []);

  const handleUploadComplete = (slug: string) => {
    setShowUpload(false);
    loadFlipbooks();
    toast.success("Flipbook created successfully!");
  };

  const handleCopyLink = (slug: string) => {
    const link = getShareableLink(slug);
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard!");
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    const success = await deleteFlipbook(id, "");
    if (success) {
      toast.success("Flipbook deleted successfully");
      loadFlipbooks();
    } else {
      toast.error("Failed to delete flipbook");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Flipbook Manager</h1>
            <p className="text-muted-foreground">
              Upload PDFs and manage your flipbook collection
            </p>
          </div>
          <Button onClick={() => setShowUpload(!showUpload)} size="lg">
            <Plus className="w-4 h-4 mr-2" />
            {showUpload ? "View Library" : "Upload New PDF"}
          </Button>
        </div>

        {/* Upload Section */}
        {showUpload ? (
          <div className="mb-8">
            <UploadPDF onUploadComplete={handleUploadComplete} />
          </div>
        ) : (
          <>
            {/* Library Section */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Your Flipbooks</h2>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : flipbooks.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mb-2">No flipbooks yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Upload your first PDF to get started
                    </p>
                    <Button onClick={() => setShowUpload(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Upload PDF
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {flipbooks.map((flipbook) => (
                    <Card key={flipbook.id} className="flex flex-col">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="w-5 h-5" />
                          {flipbook.title}
                        </CardTitle>
                        <CardDescription>
                          {flipbook.total_pages} pages • Created{" "}
                          {new Date(flipbook.created_at).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardFooter className="mt-auto flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleCopyLink(flipbook.slug)}
                        >
                          <Share2 className="w-4 h-4 mr-2" />
                          Share
                        </Button>
                        <Link to={`/view/${flipbook.slug}`} className="flex-1">
                          <Button variant="default" size="sm" className="w-full">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </Link>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(flipbook.id, flipbook.title)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Upload;
