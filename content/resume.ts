import { formatDate } from "@/lib/format";
import { DBWHISPER_EVIDENCE, requireCompleteEval } from "./evals";
import { AWS, USAGE } from "./flagship/shared";
import { projectBySlug } from "./projects";

/**
 * Résumé content — the single source of truth mirrored by /public/Mubin_Attar_Applied_AI_Engineer.pdf
 * (regenerated from this data with `npm run build:resume`) and LinkedIn. Site,
 * PDF, and LinkedIn must carry identical facts (launch checklist). Every metric
 * here is real and backed on the site (see /evals and the case studies) — no
 * résumé number exists that the portfolio can't defend.
 *
 * Written for the Applied AI Engineer market (Nov 2026): the flagship products
 * come first, each bullet is an action, what it built and a result a reader can
 * check, and the skills are the terms postings use — only ones the work shows.
 * The usage figures are read from content/flagship/shared.ts in the owner's
 * approved words; the evaluation figures from the registry with their scope.
 */

/** One measured line on the résumé, with the page that documents its method. */
export type ResumeMetric = {
  /** The figure, its scope, and its date, in one line. */
  text: string;
  /** The on-site page (or anchor) that documents how it was measured. */
  method: string;
  /** What the method link explains, named in its accessible name ("Spider result"). */
  topic: string;
};

const { policy } = DBWHISPER_EVIDENCE;
const tradepulseCanary = requireCompleteEval("TradePulse", "Look-ahead canary + parity suite");

/** A featured project as the résumé words it; its project record supplies the rest. */
type ResumeProjectEntry = {
  slug: string;
  /** What it is, in one phrase: the PDF sets it on the project's name line. */
  tagline: string;
  /** How it is built, in one sentence, where that is the evidence (checked in its public source). */
  detail?: string;
  metrics: readonly ResumeMetric[];
  stack: string;
};

/**
 * Featured projects — the résumé's own wording only. `slug` ties each entry to
 * its project record (content/projects.ts), which supplies the name, the case
 * study, and the demo and source links, so a demo that goes down loses its
 * link here in the same change that removes it from the site. Every figure is
 * read from the eval registry with its scope and date (content/evals.ts); none
 * is typed here.
 *
 * Two projects, each with a registry figure, so the résumé stays one page.
 * CrownWager and LLM Studio were retired from the portfolio on 2026-11-20
 * (spec/decisions/ADR-021); TradePulse stays as an archived project until a
 * newer public project replaces it. The PDF sets a tagline on the project's
 * name line, beside its links, so a tagline stays one phrase of about 70
 * characters.
 *
 * DBWhisper quotes only the policy corpus. The Spider sample's honest scope (a
 * historical run of the generation model alone, with sampled questions
 * dropped) needs more words than a résumé line, so it stays on /evals in full.
 * Its `detail` names what the public repository shows at the audited commit
 * (bca0635): the graph in app/graph/query_graph.py and app/graph/nodes.py, the
 * router and breakers in app/llm/router.py, and the metrics in
 * app/observability/metrics.py. TradePulse's states the boundary its case
 * study (content/projects/tradepulse.mdx) draws between the AI and the engine.
 */
const PROJECTS = [
  {
    slug: "dbwhisper",
    tagline: "Text-to-SQL agent",
    detail:
      "A LangGraph agent that retrieves schemas, generates and repairs SQL and runs approved queries read-only, with durable checkpoints and six-provider fallback.",
    metrics: [
      {
        // Every count is the registry's; the policy corpus runs in four dialects
        // (PostgreSQL, MySQL, SQL Server and SQLite), and its scope words come whole.
        text: `${policy.totalRuns} policy tests in four dialects: ${policy.runs}/${policy.runs} prohibited blocked, ${policy.allowRuns} allowed, ${policy.approvalRuns} held for approval — ${policy.kind.toLowerCase()} (${formatDate(policy.date)})`,
        method: policy.anchor,
        topic: "policy-corpus result",
      },
    ],
    stack: "FastAPI · LangGraph · pgvector · Next.js",
  },
  {
    slug: "tradepulse",
    tagline: "AI-assisted backtesting",
    detail:
      "A copilot turns trading ideas into testable strategies; a test that triples future prices proves earlier results never change.",
    metrics: [
      {
        text: `Look-ahead canary + cash-conservation tests green (${formatDate(tradepulseCanary.date)})`,
        method: tradepulseCanary.anchor,
        topic: "look-ahead tests",
      },
    ],
    stack: "FastAPI · Next.js · TimescaleDB · Redis",
  },
] as const satisfies readonly ResumeProjectEntry[];

/** A résumé project with the name and links its project record supplies. */
function withProjectRecord(entry: ResumeProjectEntry) {
  const project = projectBySlug(entry.slug);
  if (!project) throw new Error(`resume: no project record for "${entry.slug}".`);
  return {
    ...entry,
    name: project.title,
    caseStudy: `/work/${project.slug}`,
    /** The deployed demo, only while it is up (see content/projects.ts). */
    demo: project.links.live,
    source: project.links.repo,
  };
}

/**
 * The AWS services the skills line names: nine that AI Engineer postings ask
 * for, chosen from the eighteen the flagship products run on (each case study
 * lists its full set), Amazon Bedrock first (Bench Discovery's re-ranker). Each
 * label stands for services in the shared register, and
 * test/resume-pdf.test.mts proves every one is in a flagship's stack, so the
 * line can name nothing the products do not use. AWS Lambda runs the EHR
 * automation, not a flagship, so it is named in that experience line instead.
 */
export const RESUME_AWS = [
  { label: "Amazon Bedrock", services: [AWS.bedrock] },
  { label: "ECS", services: [AWS.ecs] },
  { label: "Fargate", services: [AWS.fargate] },
  { label: "RDS", services: [AWS.rds] },
  { label: "S3", services: [AWS.s3] },
  { label: "IAM", services: [AWS.iam] },
  { label: "KMS", services: [AWS.kms] },
  { label: "CloudWatch", services: [AWS.cloudwatch] },
  { label: "CloudFormation", services: [AWS.cloudformation] },
] as const;

export const resume = {
  /**
   * Page chrome — the labels app/resume/page.tsx used to hardcode (Law 3). These
   * name sections; they assert nothing. The h1 stays SITE.name, because on a
   * résumé the person is the title.
   */
  kicker: "Résumé",
  download: "Download PDF",
  /** Forward link out of the résumé, to the evidence behind it. */
  cta: { label: "See the work behind it", href: "/work" },
  labels: {
    /** The PDF's section headings: the five words résumé-screening software looks for. */
    summary: "Summary",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    education: "Education",
    /** Per-project link labels, on the page and in the PDF. */
    caseStudy: "case study",
    demo: "demo",
    source: "source",
    method: "method",
  },
  /**
   * The experience statement ("4+ years": 4 years and 1 month as of December
   * 2026, the owner's figure; 2022 – 2024 at Linescripts, then Sevina) leads,
   * with the brand role; the assistant's profile opens with this sentence.
   */
  summary:
    "Applied AI Engineer with 4+ years in software engineering, focused on generative AI since 2024. Shipped three products for legal and healthcare teams and built an open-source agent that checks SQL before it runs.",
  /** Six groups, one line each in the PDF, of the terms AI Engineer postings search for. */
  skills: [
    {
      group: "AI engineering",
      items: "Claude and OpenAI APIs, AI agents, LangGraph, RAG, tool calling, embeddings, LLM evaluation",
    },
    { group: "Languages", items: "Python, SQL, TypeScript, JavaScript, C#" },
    { group: "Frameworks", items: "FastAPI, Django REST Framework, NestJS, Next.js, React, React Native, .NET" },
    { group: "Data and ML", items: "PostgreSQL, pgvector, SQL Server, Redis, pandas, scikit-learn, XGBoost" },
    { group: "Cloud (AWS)", items: RESUME_AWS.map((service) => service.label).join(", ") },
    { group: "DevOps & testing", items: "Docker, GitHub Actions, CI/CD, canary deployments, Prometheus, pytest, Playwright" },
  ],
  experience: [
    {
      role: "AI/ML Engineer",
      org: "Sevina Technologies",
      period: "2024 – present",
      place: "Ahmedabad",
      // The two Bench Discovery figures are documented, with sample, method and
      // date, in its case study's "Measured results" (content/flagship/bench-discovery.ts).
      points: [
        "Designed and shipped Bench Discovery as the sole engineer: a multi-tenant legal review platform on AWS (FastAPI, Next.js) and a C# desktop app for offline redaction.",
        "Built hybrid RAG (keyword search and pgvector) citing the exact page, row or paragraph; gave Claude read-only tools, isolated clients with PostgreSQL row-level security and budget-checked every model call.",
        "Raised the share of evidence reaching the model from 60.7% to 88.8% on 200 LegalBench-RAG questions by adding document names and using Cohere on Amazon Bedrock to rerank 75 passages per query.",
        "Made 1,467 pages searchable and citable in 17.5 minutes in an AWS GPU trial: workers read with PaddleOCR and help index, with a bounded wait when the encoder is busy.",
        `Lead engineer for CareLTC (${USAGE.careltc.short}): worked directly with care staff to ship it on iOS and Android, and led NFC room check-ins and missed-round alerts (React Native, NestJS).`,
        "Lead Sevina's AI team, which automated 45 electronic health record tasks with Playwright on AWS Lambda. Built SQL Server pipelines for clinical reports and nursing assessments.",
        `Designed SignFlow and led its rollout to ${USAGE.signflow.sentence}. Secured patient documents with encryption, single-use signing links and timestamped PDF signatures.`,
      ],
    },
    {
      role: "Junior Python Developer",
      org: "Linescripts Software Pvt Ltd",
      period: "2022 – 2024",
      place: "Pune",
      points: [
        "Developed Python applications and REST APIs for hospital management and e-commerce using Django.",
      ],
    },
  ],
  /**
   * Featured projects — public source and a case study each. Each metric line
   * carries its method page, so the site and the PDF never show a number
   * naked.
   */
  projects: PROJECTS.map(withProjectRecord),
  education: {
    degree: "Master of Computer Applications (MCA)",
    school: "Savitribai Phule Pune University",
    year: "2021 · CGPA 8.0",
  },
  pdf: "/Mubin_Attar_Applied_AI_Engineer.pdf",
} as const;
