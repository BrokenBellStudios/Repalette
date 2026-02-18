import { useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import HeroSection from "@/components/HeroSection";
import RecolorPanel from "@/components/RecolorPanel";
import HistoryPanel from "@/components/HistoryPanel";
import Navbar from "@/components/Navbar";

const Index = () => {
  const { user } = useAuth();
  const [continuedImage, setContinuedImage] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);

  const handleContinue = useCallback((imageUrl: string) => {
    setContinuedImage(imageUrl);
  }, []);

  const handleContinuedImageUsed = useCallback(() => {
    setContinuedImage(null);
  }, []);

  const handleHistoryUpdated = useCallback(() => {
    setHistoryKey((k) => k + 1);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">
        <HeroSection />
        <RecolorPanel
          continuedImage={continuedImage}
          onContinuedImageUsed={handleContinuedImageUsed}
          onHistoryUpdated={handleHistoryUpdated}
        />
        {user && <HistoryPanel key={historyKey} onContinue={handleContinue} />}
        <footer className="py-8 text-center text-muted-foreground text-sm border-t border-border">
          <p className="font-display tracking-wide">Reforge Your Minis — Powered by AI</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
