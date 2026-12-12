type CaseStatusRelation = { status: string }

export type FaqRow = {
  id: string
  question: string
  answer: string
  case_id: string | null
  is_global: boolean
  case_studies: CaseStatusRelation | CaseStatusRelation[] | null
}

export const HOME_FAQ_LIMIT = 5

// Single rule for the public FAQ lists, so the home preview and /faq ("view all")
// cannot drift apart: general FAQs plus global ones, never from an unpublished case.
export function getListedFaqs<T extends FaqRow>(rows: T[]): T[] {
  return rows.filter((faq) => {
    if (!faq.case_id) return true

    const linkedCase = Array.isArray(faq.case_studies)
      ? faq.case_studies[0]
      : faq.case_studies

    return faq.is_global && linkedCase?.status === 'published'
  })
}

export function getHomeFaqs<T extends FaqRow>(listed: T[]): T[] {
  return listed.filter((faq) => faq.is_global).slice(0, HOME_FAQ_LIMIT)
}
