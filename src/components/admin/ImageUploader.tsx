import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface ImageUploaderProps {
  currentUrl: string;
  onUpload: (url: string) => void;
  label?: string;
}

const ImageUploader = ({ currentUrl, onUpload, label = "Image" }: ImageUploaderProps) => {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage.from("overlay-images").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("overlay-images").getPublicUrl(path);
    onUpload(urlData.publicUrl);
    setUploading(false);
    toast({ title: "Uploaded!" });
  };

  const handleRemove = async () => {
    if (currentUrl && currentUrl.includes("overlay-images")) {
      const path = currentUrl.split("overlay-images/").pop();
      if (path) {
        await supabase.storage.from("overlay-images").remove([path]);
      }
    }
    onUpload("");
  };

  return (
    <div>
      <p className="text-xs text-muted-foreground mb-1.5">{label}</p>
      {currentUrl ? (
        <div className="relative group">
          <img src={currentUrl} alt="" className="w-full h-24 object-cover rounded-lg border border-border" />
          <button
            onClick={handleRemove}
            className="absolute top-1 right-1 p-1 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-full h-20 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-accent hover:text-accent transition-colors"
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          <span className="text-xs">{uploading ? "Uploading..." : "Click to upload"}</span>
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
    </div>
  );
};

export default ImageUploader;
