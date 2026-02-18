import { useState, useRef, useEffect } from "react";
import { Wand2, Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ImageUploader from "./ImageUploader";

const EXAMPLE_PROMPTS = [
  "Make the green skin purple",
  "Change all armor from blue to gold",
  "Make the cloak deep crimson red",
  "Turn the bronze trim into silver",
  "Make it look like a Blood Angels scheme",
];

interface RecolorPanelProps {
  continuedImage: string | null;
  onContinuedImageUsed: () => void;
  onHistoryUpdated: () => void;
}

const RecolorPanel = ({ continuedImage, onContinuedImageUsed, onHistoryUpdated }: RecolorPanelProps) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [instruction, setInstruction] = useState("");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const sectionRef = useRef<HTMLElement>(null);

  // Handle continued image from history
  useEffect(() => {
    if (continuedImage) {
      setUploadedImage(continuedImage);
      setResultImage(null);
      onContinuedImageUsed();
      sectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [continuedImage, onContinuedImageUsed]);

  const uploadToStorage = async (base64: string, folder: string): Promise<string | null> => {
    if (!user) return null;
    try {
      const res = await fetch(base64);
      const blob = await res.blob();
      const ext = blob.type.split("/")[1] || "png";
      const path = `${user.id}/${folder}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("miniatures").upload(path, blob, { contentType: blob.type });
      if (error) { console.error("Upload error:", error); return null; }
      const { data: urlData } = supabase.storage.from("miniatures").getPublicUrl(path);
      return urlData.publicUrl;
    } catch (err) {
      console.error("Upload failed:", err);
      return null;
    }
  };

  const handleRecolor = async () => {
    if (!uploadedImage || !instruction.trim()) {
      toast({ title: "Missing input", description: "Please upload an image and describe how you'd like it recolored.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    setResultImage(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/recolor-miniature`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ imageBase64: uploadedImage, instruction: instruction.trim() }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to recolor");

      setResultImage(data.image);
      toast({ title: "Recoloring complete!", description: "Your miniature has been reforged." });

      // Save to history if logged in
      if (user && data.image) {
        const originalUrl = await uploadToStorage(uploadedImage, "originals");
        const resultUrl = await uploadToStorage(data.image, "results");
        if (originalUrl && resultUrl) {
          await supabase.from("recolor_history").insert({
            user_id: user.id,
            original_image_url: originalUrl,
            result_image_url: resultUrl,
            instruction: instruction.trim(),
          });
          onHistoryUpdated();
        }
      }
    } catch (err: any) {
      console.error(err);
      toast({ title: "Recoloring failed", description: err.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement("a");
    link.href = resultImage;
    link.download = "recolored-miniature.png";
    link.click();
  };

  const handleContinueRecoloring = () => {
    if (!resultImage) return;
    setUploadedImage(resultImage);
    setResultImage(null);
    setInstruction("");
    sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="recolor" ref={sectionRef} className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-display font-bold text-gold-gradient text-center mb-4">
          The Reforging Chamber
        </h2>
        <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
          Upload your miniature, describe the color changes, and let the machine spirit do the rest.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Your Miniature</label>
              <ImageUploader
                onImageSelected={setUploadedImage}
                currentImage={uploadedImage}
                onClear={() => { setUploadedImage(null); setResultImage(null); }}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Recolor Instructions</label>
              <textarea
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder='e.g. "Make the green skin purple and the armor gold"'
                className="w-full min-h-[120px] bg-card border border-border rounded-lg p-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {EXAMPLE_PROMPTS.map((prompt) => (
                  <button key={prompt} onClick={() => setInstruction(prompt)} className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors">
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleRecolor}
              disabled={isLoading || !uploadedImage || !instruction.trim()}
              className="w-full flex items-center justify-center gap-3 bg-primary text-primary-foreground font-display font-semibold py-4 rounded-lg shadow-gold hover:brightness-110 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none text-lg tracking-wide"
            >
              {isLoading ? (<><Loader2 className="w-5 h-5 animate-spin" />Reforging...</>) : (<><Wand2 className="w-5 h-5" />Recolor Miniature</>)}
            </button>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Recolored Result</label>
            <div className="rounded-lg border-2 border-border bg-card min-h-[300px] flex items-center justify-center overflow-hidden">
              {isLoading ? (
                <div className="flex flex-col items-center gap-4 p-8 text-center">
                  <div className="w-16 h-16 rounded-full border-4 border-muted border-t-primary animate-spin" />
                  <p className="text-muted-foreground">The machine spirit is working...</p>
                  <p className="text-muted-foreground text-sm">This may take 15–30 seconds</p>
                </div>
              ) : resultImage ? (
                <div className="w-full">
                  <div className="relative group">
                    <img src={resultImage} alt="Recolored miniature" className="w-full h-auto max-h-[500px] object-contain" />
                    <button onClick={handleDownload} className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm text-foreground p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-primary-foreground">
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-4 border-t border-border">
                    <button
                      onClick={handleContinueRecoloring}
                      className="w-full flex items-center justify-center gap-2 bg-muted text-foreground font-display font-semibold py-3 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      <Wand2 className="w-4 h-4" />
                      Continue Recoloring With This Image
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                  <Wand2 className="w-10 h-10 text-muted-foreground/40" />
                  <p className="text-muted-foreground">Your recolored miniature will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecolorPanel;
