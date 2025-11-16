# Documentation Index

> Last updated: 2024-11-16

## Overview

This directory contains all project documentation for the MCP Yield Server, organized by category. Each subdirectory has its own INDEX.md for detailed listings.

## Quick Links

- [Architecture](./architecture/INDEX.md) - System design and architecture
- [Decisions](./decisions/INDEX.md) - Architecture Decision Records (ADRs)
- [Guides](./guides/INDEX.md) - How-to guides and tutorials
- [Learnings](./learnings/INDEX.md) - Insights and retrospectives
- [Plans](./plans/INDEX.md) - Implementation plans and roadmaps
- [Feedback](./feedback/INDEX.md) - Review feedback and discussions
- [API](./api/INDEX.md) - API documentation and analysis
- [Reference](./reference/INDEX.md) - Reference materials and external docs
- [Testing](./testing/INDEX.md) - Test reports and logs
- [Archive](./archive/) - Archived documents

## Recent Documents

| Date | Category | Document | Description |
|------|----------|----------|-------------|
| 2024-11-16 | guides | [guide-development-setup-2024-11-16.md](./guides/guide-development-setup-2024-11-16.md) | Development environment setup |
| 2024-11-15 | testing | [testing-bundle-stdio-2024-11-15.md](./testing/reports/testing-bundle-stdio-2024-11-15.md) | Bundle test report for stdio transport |
| 2024-10-18 | plans | [plan-parallel-tdd-fixes-2024-10-18.md](./plans/plan-parallel-tdd-fixes-2024-10-18.md) | Parallel TDD implementation plan |
| 2024-10-18 | learnings | [learning-parallel-fixes-2024-10-18.md](./learnings/learning-parallel-fixes-2024-10-18.md) | Insights from parallel TDD approach |
| 2024-10-18 | learnings | [learning-schema-mismatch-fix-2024-10-18.md](./learnings/learning-schema-mismatch-fix-2024-10-18.md) | StakeKit schema mismatch lessons |
| 2024-10-18 | testing | [testing-merge-verification-2024-10-18.md](./testing/reports/testing-merge-verification-2024-10-18.md) | Merge verification results |
| 2024-10-18 | testing | [testing-stdio-bash-2024-10-18.md](./testing/reports/testing-stdio-bash-2024-10-18.md) | STDIO bash integration tests |

## Document Count by Category

- **Architecture**: 5 documents
- **Decisions**: 0 ADRs
- **Guides**: 3 guides
- **Learnings**: 2 documents
- **Plans**: 2 plans
- **Feedback**: 0 documents
- **API**: 1 document
- **Reference**: 32+ documents (blog posts and external API docs)
- **Testing**: 4 test reports
- **Archive**: 18+ archived documents

**Total Active Documents**: 44 documents (excluding archive)

## Document Organization

### Standard Categories

**Architecture** - High-level system design
- Project overview and scope
- Component architecture
- Technology stack decisions
- Infrastructure design

**Decisions** - Architecture Decision Records
- Major technical decisions
- Alternatives considered
- Trade-offs and consequences
- Historical decision context

**Guides** - Step-by-step instructions
- Setup and configuration
- Deployment procedures
- Best practices
- Troubleshooting

**Learnings** - Insights and discoveries
- Lessons from implementation
- Mistakes and how to avoid them
- Performance insights
- Tool/library discoveries

**Plans** - Implementation roadmaps
- Feature implementation plans
- Technical task breakdown
- Project milestones
- Effort estimates

**Feedback** - Review discussions
- Code review notes
- Design review feedback
- Stakeholder input
- Discussion summaries

**API** - API documentation
- Endpoint specifications
- Request/response formats
- Authentication guides
- Integration analysis

**Reference** - External materials
- Blog posts and articles
- External API documentation
- Specifications and standards
- Command references

**Testing** - Quality assurance
- Test execution reports
- Testing strategies
- Performance benchmarks
- Bug reproduction steps

## How to Use This Documentation

### Finding Information
1. Start with this index or relevant category index
2. Use the "Quick Links" for category navigation
3. Check "Recent Documents" for latest updates
4. Search within specific categories for topics

### Creating New Documentation
1. Choose the appropriate category directory
2. Use naming convention: `category-topic-YYYY-MM-DD.md`
3. Follow the template for that document type
4. Update the category INDEX.md
5. Update this master INDEX.md "Recent Documents" section
6. Add proper frontmatter to the document

### Naming Conventions

**Format**: `category-topic-YYYY-MM-DD.md`

Examples:
- `architecture-auth-flow-2024-11-16.md`
- `plan-implement-caching-2024-11-16.md`
- `learning-typescript-patterns-2024-11-16.md`
- `testing-integration-results-2024-11-16.md`

**Undated documents** (for evergreen content):
- `guide-deployment-checklist.md`
- `reference-api-commands.md`

## Contributing to Documentation

When adding or updating documentation:

1. **Choose the right category** based on document purpose
2. **Use consistent naming** with dates for versioned docs
3. **Follow templates** for structured content
4. **Update indices** at both category and master level
5. **Add frontmatter** with metadata
6. **Link related docs** for discoverability
7. **Keep it current** - update or archive outdated content

## Frontmatter Template

All documents should include frontmatter:

```yaml
---
title: Document Title
category: architecture|decision|guide|learning|plan|feedback|api|reference|testing
date: YYYY-MM-DD
status: draft|review|active|completed|archived
authors: Names or "Claude + User"
tags: [tag1, tag2, tag3]
---
```

## Archive Policy

Documents are moved to [archive/](./archive/) when:
- Plans are fully completed
- Information becomes outdated
- Documents are superseded by newer versions
- Content is no longer relevant to active development

Archived documents are kept for historical reference but are not actively maintained.

## Project Context

**Project**: MCP Yield Server
**Purpose**: Model Context Protocol server for DeFi yield discovery
**Stack**: TypeScript, MCP SDK, StakeKit API
**Documentation Started**: October 2024

## Maintenance

This documentation structure is maintained using the `markdown-organizer` skill guidelines. For questions or suggestions about documentation organization, refer to the skill documentation or create an issue.

---

**Note**: This index is automatically maintained. Last reviewed: 2024-11-16
