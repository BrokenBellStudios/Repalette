import { useCallback, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  currentImage: string | null;
  onClear: () => void;
}

const ImageUploader = ({ onImageSelected, currentImage, onClear }: ImageUploaderProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onImageSelected(result);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  if (currentImage) {
    return (
      <div className="relative group">
        <div className="rounded-lg overflow-hidden border-2 border-gold-dim bg-card">
          <img
            src={currentImage}
            alt="Uploaded miniature"
            className="w-full h-auto max-h-[500px] object-contain bg-background"
          />
        </div>
        <button
          onClick={onClear}
          className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm text-foreground p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`flex flex-col items-center justify-center w-full min-h-[300px] rounded-lg border-2 border-dashed cursor-pointer transition-all duration-300 ${
        isDragging
          ? "border-primary bg-primary/10 scale-[1.02]"
          : "border-border hover:border-gold-dim bg-card/50"
      }`}
    >
      <div className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="p-4 rounded-full bg-muted">
          {isDragging ? (
            <ImageIcon className="w-10 h-10 text-primary" />
          ) : (
            <Upload className="w-10 h-10 text-muted-foreground" />
          )}
        </div>
        <div>
          <p className="text-foreground font-medium text-lg">
            {isDragging ? "Drop your miniature here" : "Upload your miniature"}
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Drag & drop or click to browse — PNG, JPG, WEBP
          </p>
        </div>
      </div>
      <input
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />
    </label>
  );
};

export default ImageUploader;
