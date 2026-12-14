#!/usr/bin/env node
/* eslint-env node */
// Maps a release version to its CHANGELOG.md section.
//
//   node scripts/changelog.js --check          verify package.json version, changelog and tag agree
//   node scripts/changelog.js [version]        print that version's changelog section (default: package.json)
//
// When CI_COMMIT_TAG is set, --check also requires it to equal `v<package.json version>`.
const fs = require("fs")
const path = require("path")

const root = path.join(__dirname, "..")

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Returns the body of the "## [version]" section, or undefined when there is none.
function sectionForVersion(changelog, version) {
  const heading = new RegExp(`^## \\[${escapeRegExp(version)}\\].*$`, "m")
  const start = heading.exec(changelog)
  if (!start) {
    return undefined
  }
  const rest = changelog.slice(start.index + start[0].length)
  const next = rest.search(/^## \[/m)
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

// Returns a list of problems; empty when everything agrees.
function check({ version, changelog, tag }) {
  const problems = []
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    problems.push(`package.json version "${version}" is not MAJOR.MINOR.PATCH`)
  }
  const section = sectionForVersion(changelog, version)
  if (section === undefined) {
    problems.push(`CHANGELOG.md has no "## [${version}]" section`)
  } else if (!section) {
    problems.push(`CHANGELOG.md section for ${version} is empty`)
  }
  if (tag && tag !== `v${version}`) {
    problems.push(`tag "${tag}" does not match package.json version (expected "v${version}")`)
  }
  return problems
}

function main(argv) {
  const { version: packageVersion } = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  )
  const changelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8")

  if (argv.includes("--check")) {
    const problems = check({
      version: packageVersion,
      changelog,
      tag: process.env.CI_COMMIT_TAG,
    })
    if (problems.length) {
      problems.forEach((problem) => console.error(`error: ${problem}`))
      return 1
    }
    console.log(`ok: ${packageVersion}`)
    return 0
  }

  const version = argv.find((arg) => !arg.startsWith("--")) || packageVersion
  const section = sectionForVersion(changelog, version)
  if (!section) {
    console.error(`error: no changelog section for ${version}`)
    return 1
  }
  console.log(section)
  return 0
}

if (require.main === module) {
  process.exit(main(process.argv.slice(2)))
}

module.exports = { sectionForVersion, check }
