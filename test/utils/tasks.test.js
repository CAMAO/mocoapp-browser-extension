import { findTasksInSources, groupTaskOptions } from "../../src/js/utils"

const tasks = [
  { label: "Projektmanagement", value: 1 },
  { label: "Strategische Beratung", value: 2 },
  { label: "(Social Media & Content-Produktion)", value: 3 },
  { label: "Dringende Anpassungen Website", value: 4 },
]

describe("utils", () => {
  describe("findTasksInSources", () => {
    it("finds tasks named in labels", () => {
      const result = findTasksInSources(tasks, {
        labels: ["Bug", "Strategische Beratung"],
        description: "",
      })
      expect(result.map((t) => t.value)).toEqual([2])
    })

    it("falls back to the description when no label names a task", () => {
      const result = findTasksInSources(tasks, {
        labels: ["Bug"],
        description: "Bitte unter Dringende Anpassungen Website buchen",
      })
      expect(result.map((t) => t.value)).toEqual([4])
    })

    it("favours labels over the description", () => {
      const result = findTasksInSources(tasks, {
        labels: ["Projektmanagement"],
        description: "Strategische Beratung und Dringende Anpassungen Website",
      })
      expect(result.map((t) => t.value)).toEqual([1])
    })

    it("matches case-insensitively and ignores the parentheses of non-billable tasks", () => {
      const result = findTasksInSources(tasks, {
        labels: ["social media & content-produktion"],
        description: "",
      })
      expect(result.map((t) => t.value)).toEqual([3])
    })

    it("returns several tasks when several are named", () => {
      const result = findTasksInSources(tasks, {
        labels: ["Projektmanagement", "Strategische Beratung"],
        description: "",
      })
      expect(result.map((t) => t.value)).toEqual([1, 2])
    })

    it("returns nothing without sources or matches", () => {
      expect(findTasksInSources(tasks, undefined)).toEqual([])
      expect(findTasksInSources(tasks, { labels: ["Bug"], description: "nothing" })).toEqual([])
    })
  })

  describe("groupTaskOptions", () => {
    it("returns the plain list for zero or one ticket task", () => {
      expect(groupTaskOptions(tasks, [])).toBe(tasks)
      expect(groupTaskOptions(tasks, [2])).toBe(tasks)
    })

    it("splits into ticket tasks and optional extras for several ticket tasks", () => {
      const groups = groupTaskOptions(tasks, [1, 2])
      expect(groups).toHaveLength(2)
      expect(groups[0].options.map((t) => t.value)).toEqual([1, 2])
      expect(groups[1].label).toMatch(/optional/i)
      expect(groups[1].options.map((t) => t.value)).toEqual([3, 4])
    })
  })
})
