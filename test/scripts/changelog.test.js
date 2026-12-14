const { sectionForVersion, check } = require("../../scripts/changelog")

const changelog = `# Changelog

## [2.20.0] – 2026-12-14

### Added

- Something new

## [2.19.1] – 2026-12-01

### Fixed

- Something fixed
`

describe("scripts/changelog", () => {
  describe("sectionForVersion", () => {
    it("returns only the section of the requested version", () => {
      expect(sectionForVersion(changelog, "2.20.0")).toEqual("### Added\n\n- Something new")
      expect(sectionForVersion(changelog, "2.19.1")).toEqual("### Fixed\n\n- Something fixed")
    })

    it("returns undefined for an unknown version", () => {
      expect(sectionForVersion(changelog, "9.9.9")).toBeUndefined()
    })

    it("does not treat the dots in a version as wildcards", () => {
      expect(sectionForVersion(changelog, "2x20x0")).toBeUndefined()
    })
  })

  describe("check", () => {
    it("passes when version, changelog and tag agree", () => {
      expect(check({ version: "2.20.0", changelog, tag: "v2.20.0" })).toEqual([])
    })

    it("passes without a tag (branch pipelines)", () => {
      expect(check({ version: "2.20.0", changelog })).toEqual([])
    })

    it("fails when the changelog has no section for the version", () => {
      expect(check({ version: "2.21.0", changelog })).toEqual([
        'CHANGELOG.md has no "## [2.21.0]" section',
      ])
    })

    it("fails when the section is empty", () => {
      const empty = "## [2.21.0] – 2026-12-15\n\n## [2.20.0] – 2026-12-14\n\n- x\n"
      expect(check({ version: "2.21.0", changelog: empty })).toEqual([
        "CHANGELOG.md section for 2.21.0 is empty",
      ])
    })

    it("fails when the tag does not match the package version", () => {
      expect(check({ version: "2.20.0", changelog, tag: "v2.19.1" })).toEqual([
        'tag "v2.19.1" does not match package.json version (expected "v2.20.0")',
      ])
    })

    it("fails on a version that is not MAJOR.MINOR.PATCH", () => {
      expect(check({ version: "2.20", changelog })[0]).toMatch(/not MAJOR\.MINOR\.PATCH/)
    })
  })
})
