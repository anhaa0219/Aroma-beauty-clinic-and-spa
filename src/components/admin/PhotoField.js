'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Camera } from 'lucide-react';
import { shrinkPhoto } from '@/lib/shrinkPhoto';

/** Photo picker with a preview. onChange({ blob, cutout }) gets the shrunk JPEG; current is the saved photo's url. */
export default function PhotoField({ current, hint, onChange }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = async (file) => {
    if (!file) return;
    setError('');
    try {
      const photo = await shrinkPhoto(file);
      setPreview(URL.createObjectURL(photo.blob));
      onChange(photo);
    } catch {
      setError('Энэ зургийг уншиж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.');
    }
  };

  const image = preview || current;
  return (
    <div>
      <label className="relative flex aspect-[2/1] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted text-center focus-within:border-primary hover:border-primary">
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
        {image ? (
          <>
            <Image src={image} alt="" fill unoptimized className="object-contain" />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background px-4 py-2 text-sm font-bold shadow">
              <Camera className="h-4 w-4" /> Солих
            </span>
          </>
        ) : (
          <>
            <Camera className="h-8 w-8 text-primary" />
            <span className="font-bold">Зураг оруулах</span>
            {hint && <span className="px-6 text-sm text-muted-foreground">{hint}</span>}
          </>
        )}
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}
    </div>
  );
}
