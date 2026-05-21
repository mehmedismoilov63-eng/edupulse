'use client';
import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Camera, Loader2, Upload } from 'lucide-react';
import apiClient from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-store';

export function AvatarUpload() {
  const fileRef = useRef<HTMLInputElement>(null);
  const user = useAuth((s) => s.user);
  const refresh = useAuth((s) => s.refresh);
  const [preview, setPreview] = useState<string | null>(user?.avatar ?? null);

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await apiClient.post<{ success: boolean; data: { url: string } }>(
        '/uploads/avatar',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data;
    },
    onSuccess: (data) => {
      setPreview(data.url);
      void refresh();
      toast.success('Avatar yangilandi');
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Yuklash xatosi'),
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Fayl 5 MB dan oshmasligi kerak");
      return;
    }
    // Preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
    upload.mutate(file);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <div className="grid size-20 place-items-center rounded-full bg-primary-soft text-primary text-2xl font-bold overflow-hidden">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="avatar" className="size-full object-cover" />
          ) : (
            (user?.firstName?.[0] ?? '?') + (user?.lastName?.[0] ?? '')
          )}
        </div>
        {upload.isPending && (
          <div className="absolute inset-0 grid place-items-center rounded-full bg-foreground/50">
            <Loader2 className="size-6 animate-spin text-white" />
          </div>
        )}
      </div>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
        >
          {preview ? <Camera className="size-3.5" /> : <Upload className="size-3.5" />}
          {preview ? "Avatar o'zgartirish" : 'Avatar yuklash'}
        </Button>
        <p className="mt-1 text-xs text-text-3">JPG/PNG/WebP · max 5 MB</p>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
