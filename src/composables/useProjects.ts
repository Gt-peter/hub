import rawProjects from '@/data/projects.json'
import type { Project } from '@/types/project'

/**
 * deployDate 내림차순 정렬 (최신 배포가 위).
 * deployDate 가 null(배포 예정)이면 최상단, 그 안에서는 startDate 최신순.
 */
export function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => {
    if (a.deployDate === null && b.deployDate === null) return b.startDate.localeCompare(a.startDate)
    if (a.deployDate === null) return -1
    if (b.deployDate === null) return 1
    return b.deployDate.localeCompare(a.deployDate) || b.startDate.localeCompare(a.startDate)
  })
}

const projects: Project[] = sortProjects(rawProjects as Project[])

/** projects.json 에 등장한 category 를 등장 순서대로 중복 없이 추출 */
const categories: string[] = [...new Set(projects.map((p) => p.category))]

export function useProjects() {
  return {
    projects,
    categories,
    countBy: (category: string) => projects.filter((p) => p.category === category).length,
  }
}

/** YYYY-MM-DD → 2026.10.15 */
export function formatDate(date: string | null): string {
  return date ? date.replaceAll('-', '.') : '배포 예정'
}
