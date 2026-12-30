import { supabase } from '@/integrations/supabase/client';
import { compressImage } from './compressImage';

/** Moves pasted base64 images out of rich-text HTML into Storage, so rows stay small and images can be cached. */
export async function uploadEmbeddedImages(html: string): Promise<string> {
  const sources = new Set(html.match(/data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+/g) ?? []);
  for (const src of sources) {
    const blob = await compressImage(await (await fetch(src)).blob());
    const path = `blog/${crypto.randomUUID()}.${blob.type.split('/')[1].replace('svg+xml', 'svg')}`;
    const { error } = await supabase.storage.from('website-assets').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
    if (error) throw error;
    html = html.split(src).join(supabase.storage.from('website-assets').getPublicUrl(path).data.publicUrl);
  }
  return html;
}
