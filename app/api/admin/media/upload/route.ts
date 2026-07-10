import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import sharp from 'sharp'

export const runtime = 'nodejs'

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
const MAX_IMAGE_EDGE = 1800
const WEBP_QUALITY = 82

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase configuration')
  }

  return { url, key }
}

function safeFilename(filename: string) {
  const name = filename.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '-')
  return `${name || 'image'}.webp`
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ message: 'Missing authorization header' }, { status: 401 })
    }

    const { url, key } = getSupabaseConfig()
    const supabase = createClient(url, key, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      return NextResponse.json({ message: 'Invalid session' }, { status: 401 })
    }

    const { data: adminUser, error: adminError } = await supabase
      .from('User')
      .select('role, status')
      .eq('id', authData.user.id)
      .single()

    if (adminError || !adminUser || adminUser.status !== 'ACTIVE' || !['ADMIN', 'SUPER_ADMIN'].includes(adminUser.role)) {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'Image file is required' }, { status: 400 })
    }

    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      return NextResponse.json({ message: 'Only raster image uploads are supported' }, { status: 400 })
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ message: 'Image must be 15MB or smaller' }, { status: 400 })
    }

    const input = Buffer.from(await file.arrayBuffer())
    const compressed = await sharp(input)
      .rotate()
      .resize({
        width: MAX_IMAGE_EDGE,
        height: MAX_IMAGE_EDGE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toBuffer()

    const filename = safeFilename(file.name)
    const path = `admin/${Date.now()}-${filename}`
    const upload = await supabase.storage.from('media').upload(path, compressed, {
      contentType: 'image/webp',
      upsert: false,
    })

    if (upload.error) {
      return NextResponse.json({ message: upload.error.message }, { status: 400 })
    }

    const { data: publicUrl } = supabase.storage.from('media').getPublicUrl(upload.data.path)
    const { data: mediaAsset, error: insertError } = await supabase
      .from('MediaAsset')
      .insert({
        filename,
        url: publicUrl.publicUrl,
        mimetype: 'image/webp',
        size: compressed.byteLength,
      })
      .select('*')
      .single()

    if (insertError) {
      await supabase.storage.from('media').remove([upload.data.path])
      return NextResponse.json({ message: insertError.message }, { status: 400 })
    }

    return NextResponse.json({
      data: mediaAsset,
      compression: {
        originalSize: file.size,
        compressedSize: compressed.byteLength,
        format: 'image/webp',
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to upload image'
    return NextResponse.json({ message }, { status: 500 })
  }
}
