import { useState } from "react";
import { Link } from "react-router-dom";
import { Upload, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import FlipbookViewer from "@/components/FlipbookViewer";

const Index = () => {
  const [showDemo, setShowDemo] = useState(false);

  if (showDemo) {
    return <FlipbookViewer title="Digital Magazine Demo" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold text-white">
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Flipbook Viewer
            </span>
          </h1>
          <p className="text-xl text-slate-300">
            Create beautiful, interactive flipbooks from your PDFs
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Demo Card */}
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <BookOpen className="w-6 h-6 text-amber-400" />
                View Demo
              </CardTitle>
              <CardDescription className="text-slate-400">
                Experience our interactive flipbook with a sample magazine
              </CardDescription>
            </CardHeader>
            <CardContent className="text-slate-300">
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Realistic page flipping animation
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Page turn sound effects
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Zoom and fullscreen support
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Thumbnail navigation
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                onClick={() => setShowDemo(true)}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                size="lg"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                View Demo
              </Button>
            </CardFooter>
          </Card>

          {/* Upload Card */}
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Upload className="w-6 h-6 text-amber-400" />
                Upload PDF
              </CardTitle>
              <CardDescription className="text-slate-400">
                Convert your PDFs into shareable flipbooks
              </CardDescription>
            </CardHeader>
            <CardContent className="text-slate-300">
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Automatic PDF to image conversion
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Cloud storage with Supabase
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Generate shareable links
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  Manage your flipbook library
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link to="/upload" className="w-full">
                <Button
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  size="lg"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload PDF
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-slate-400 text-sm">
          <p>Powered by React, Supabase, and PDF.js</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
