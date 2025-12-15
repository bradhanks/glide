import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types - update these based on your actual schema
export interface Location {
  id: string
  slug: string
  name: string
  hero_title: string
  hero_description: string
  hero_video_url?: string
  hero_video_poster?: string
  hero_cta_text?: string
  hero_cta_href?: string
  awards_title?: string
  testimonials_title?: string
  testimonials_subtitle?: string
  form_title?: string
  form_service_name?: string
  meta_title?: string
  meta_description?: string
  created_at: string
  updated_at: string
}

export interface LocationStorytellingStep {
  id: string
  location_id: string
  title: string
  description: string
  background_image: string
  order: number
}

export interface LocationTestimonial {
  id: string
  location_id: string
  quote: string
  author: string
  avatar_url: string
  order: number
}

export interface LocationAward {
  id: string
  location_id: string
  icon_url: string
  icon_alt: string
  text: string
  order: number
}

// Fetch functions
export async function getLocationBySlug(slug: string): Promise<Location | null> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error) {
    console.error('Error fetching location:', error)
    return null
  }

  return data
}

export async function getLocationStorytellingSteps(
  locationId: string,
): Promise<LocationStorytellingStep[]> {
  const { data, error } = await supabase
    .from('location_storytelling_steps')
    .select('*')
    .eq('location_id', locationId)
    .order('order', { ascending: true })

  if (error) {
    console.error('Error fetching storytelling steps:', error)
    return []
  }

  return data || []
}

export async function getLocationTestimonials(
  locationId: string,
): Promise<LocationTestimonial[]> {
  const { data, error } = await supabase
    .from('location_testimonials')
    .select('*')
    .eq('location_id', locationId)
    .order('order', { ascending: true })

  if (error) {
    console.error('Error fetching testimonials:', error)
    return []
  }

  return data || []
}

export async function getLocationAwards(
  locationId: string,
): Promise<LocationAward[]> {
  const { data, error } = await supabase
    .from('location_awards')
    .select('*')
    .eq('location_id', locationId)
    .order('order', { ascending: true })

  if (error) {
    console.error('Error fetching awards:', error)
    return []
  }

  return data || []
}

// Get all location data in one call
export async function getFullLocationData(slug: string) {
  const location = await getLocationBySlug(slug)

  if (!location) {
    return null
  }

  const [storytellingSteps, testimonials, awards] = await Promise.all([
    getLocationStorytellingSteps(location.id),
    getLocationTestimonials(location.id),
    getLocationAwards(location.id),
  ])

  return {
    location,
    storytellingSteps,
    testimonials,
    awards,
  }
}

// Get all location slugs for static generation
export async function getAllLocationSlugs(): Promise<string[]> {
  const { data, error } = await supabase.from('locations').select('slug')

  if (error) {
    console.error('Error fetching location slugs:', error)
    return []
  }

  return data?.map((loc) => loc.slug) || []
}
