// web/src/lib/sanity.ts
import {createClient} from 'next-sanity'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'tftsdpi3',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-03-01',
  useCdn: false,
})

// ✅ تصدير sanityClient ليتوافق مع جميع الخدمات
export const sanityClient = client
