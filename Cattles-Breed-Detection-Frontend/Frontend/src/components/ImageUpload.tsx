import { useState, useRef } from "react";
import Webcam from "react-webcam";
import { Upload, Camera, X } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  selectedImage: string | null;
  onClear: () => void;
}

const ImageUpload = ({ onImageSelect, selectedImage, onClear }: ImageUploadProps) => {
  const [mode, setMode] = useState<"upload" | "camera">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const webcamRef = useRef<Webcam>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      onImageSelect(file);
    } else {
      toast.error("Please upload a valid image file");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleClick = () => {
    if (mode === "upload") {
      fileInputRef.current?.click();
    }
  };

  const capturePhoto = () => {
    const screenshot = webcamRef.current?.getScreenshot();
    if (!screenshot) {
      toast.error("Unable to capture image from camera");
      return;
    }

    fetch(screenshot)
      .then((res) => res.blob())
      .then((blob) => {
        const file = new File([blob], `webcam-${Date.now()}.png`, { type: "image/png" });
        onImageSelect(file);
      })
      .catch(() => {
        toast.error("Unable to process captured image");
      });
  };

  const renderUploadCard = () => (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={
        `
            relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
            transition-all duration-300 bg-gradient-card
            ${isDragging 
              ? "border-primary bg-primary/5 scale-105" 
              : "border-border hover:border-primary hover:shadow-elegant"
            }
          `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className="p-4 rounded-full bg-primary/10">
          <Upload className="w-12 h-12 text-primary" />
        </div>
        <div>
          <p className="text-xl font-semibold text-foreground mb-2">
            Upload Cattle or Buffalo Image
          </p>
          <p className="text-muted-foreground">
            Drag and drop or click to browse
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Supports JPG, PNG, WEBP
          </p>
        </div>
      </div>
    </div>
  );

  const renderCameraCard = () => (
    <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-card p-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/png"
          videoConstraints={{ facingMode: "environment" }}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={capturePhoto}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant hover:bg-primary/90 transition"
        >
          <Camera className="h-4 w-4" />
          Capture Photo
        </button>
        <button
          type="button"
          onClick={() => setMode("upload")}
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Switch to Upload
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    if (selectedImage) {
      return (
        <div className="relative rounded-xl overflow-hidden shadow-elegant bg-card">
          <button
            onClick={onClear}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={selectedImage}
            alt="Selected livestock"
            className="w-full h-auto max-h-[500px] object-contain"
          />
        </div>
      );
    }

    return mode === "camera" ? renderCameraCard() : renderUploadCard();
  };

  return (
    <div id="upload" className="w-full max-w-2xl mx-auto animate-scale-in">
      <div className="flex items-center justify-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            mode === "upload"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          Upload
        </button>
        <button
          type="button"
          onClick={() => setMode("camera")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            mode === "camera"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          Camera
        </button>
      </div>
      {renderContent()}
    </div>
  );
};

export default ImageUpload;
