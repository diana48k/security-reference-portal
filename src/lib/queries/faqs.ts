import { getListedFaqs, type FaqRow } from '@/src/lib/faq-utils'
import { createSupabaseServerClient } from '@/src/lib/supabase/server'

export async function getPublicFaqs(): Promise<FaqRow[]> {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from('faqs')
    .select('id, question, answer, case_id, is_global, case_studies (status)')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)

  return getListedFaqs((data ?? []) as unknown as FaqRow[])
}
