"use client";

import { type MouseEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from "react";

type Language = "en" | "ko";

const navItems = [
  { key: "work", href: "#work" },
  { key: "timeline", href: "#timeline" },
  { key: "research", href: "#research" },
  { key: "archive", href: "#archive" },
  { key: "about", href: "#about" },
] as const;

type Project = {
  slug: string;
  index: string;
  label: string;
  title: string;
  summary: string;
  detail: string;
  story?: string;
  pipeline?: string[];
  learning?: string;
  role: string;
  stack: string[];
  highlights: string[];
  href: string;
  ko: {
    label: string;
    title: string;
    summary: string;
    detail: string;
    story?: string;
    pipeline?: string[];
    learning?: string;
    role: string;
    highlights: string[];
  };
};

type TimelineNoteSection = {
  label: string;
  body: string;
};

type TimelineItem = {
  id: string;
  index: string;
  navLabel: string;
  detailNavLabel: string;
  label: string;
  title: string;
  meta: string;
  noteSections?: TimelineNoteSection[];
  ko: {
    detailNavLabel: string;
    label: string;
    title: string;
    meta: string;
    noteSections?: TimelineNoteSection[];
  };
};

const projects: Project[] = [
  {
    slug: "spotline",
    index: "01",
    label: "STATISTICAL MODEL / 2026",
    title: "SPOTLINE",
    summary: "Forecasting tomorrow's restaurant visitors with a leakage-aware ridge regression model.",
    detail: "SPOTLINE is the machine-learning layer of a computer-vision analytics pipeline designed for small businesses. Visitor signals captured from CCTV are stored as data, analyzed statistically, and returned to the front end as information that store owners can use.",
    story: "Submitted to the Google AI Agent Challenge, SPOTLINE connects real-time visitor observation with practical decision support. Computer vision captures information about people entering a store, the signals are accumulated in a database, and a machine-learning model turns that history into statistical insight for the front end.",
    pipeline: ["CCTV / Computer Vision", "Visitor data in DB", "ML model", "Statistical analysis", "Front-end insight"],
    learning: "I owned the machine-learning part of the pipeline. Building this model gave me a practical way to study statistical analysis: how to define useful signals, prevent future-data leakage, validate a model, and translate predictions into information that people can act on.",
    role: "Machine-learning model · statistical analysis · feature engineering",
    stack: ["Python", "Pandas", "scikit-learn", "Jupyter"],
    highlights: ["Ridge Regression + GridSearchCV", "5-Fold Cross Validation", "Future-data leakage prevention", "MAE 5.96 · R² 0.6552"],
    href: "https://github.com/prestige-kim/SPOTLINE_statistical_analysis_model",
    ko: {
      label: "STATISTICAL MODEL / 2026",
      title: "SPOTLINE",
      summary: "데이터 누수 없이 내일의 식당 방문객 수를 예측하는 Ridge Regression 모델입니다.",
      detail: "SPOTLINE은 소상공인을 위한 Computer Vision analytics pipeline의 machine-learning layer입니다. CCTV에서 포착한 방문객 신호를 데이터로 쌓고, 통계적으로 분석해 매장 운영에 활용할 수 있는 insight로 바꿉니다.",
      story: "Google AI Agent Challenge에 출품한 SPOTLINE은 실시간 방문객 관찰과 실용적인 decision support를 연결합니다. Computer Vision으로 매장에 들어오는 사람의 흐름을 포착하고, DB에 쌓인 기록을 ML model로 분석해 front end에서 바로 읽을 수 있는 정보로 전달합니다.",
      pipeline: ["CCTV / Computer Vision", "Visitor data 수집", "ML model", "Statistical analysis", "Front-end insight"],
      learning: "이 프로젝트에서는 machine-learning model을 맡았습니다. 어떤 신호가 실제로 쓸모 있는지 정의하고, future-data leakage를 막고, 모델을 검증한 뒤 예측값을 사람이 활용할 수 있는 정보로 바꾸는 과정을 경험했습니다.",
      role: "Machine-learning model · 통계 분석 · feature engineering",
      highlights: ["Ridge Regression + GridSearchCV", "5-Fold Cross Validation", "Future-data leakage 방지", "MAE 5.96 · R² 0.6552"],
    },
  },
  {
    slug: "portfolio-site",
    index: "02",
    label: "PORTFOLIO / 2026",
    title: "PORTFOLIO SITE",
    summary: "A bilingual portfolio that turns projects, research, and experience into an interactive personal narrative.",
    detail: "This portfolio brings selected work, research notes, recognition, and experience into one responsive interface. It is built with Next.js and vinext, then published automatically through GitHub Pages.",
    role: "Product design · front-end implementation · deployment",
    stack: ["Next.js", "TypeScript", "CSS", "vinext"],
    highlights: ["Korean and English interface", "Responsive interactive project briefs", "Static export for GitHub Pages", "Automated deployment workflow"],
    href: "https://github.com/prestige-kim/prestige-kim.github.io",
    ko: {
      label: "PORTFOLIO / 2026",
      title: "PORTFOLIO SITE",
      summary: "프로젝트·연구·경험을 하나의 이야기로 연결한 한·영 인터랙티브 포트폴리오입니다.",
      detail: "선별한 프로젝트와 연구 기록, 수상 및 경험을 하나의 반응형 인터페이스에 담았습니다. Next.js와 vinext로 구현하고 GitHub Pages를 통해 자동 배포합니다.",
      role: "Product design · front-end 구현 · 배포",
      highlights: ["한국어·영어 인터페이스", "반응형 project brief", "GitHub Pages용 static export", "자동 배포 workflow"],
    },
  },
  {
    slug: "cody-usage-overlay",
    index: "03",
    label: "MACOS UTILITY / 2026",
    title: "CODY USAGE OVERLAY",
    summary: "A native macOS overlay that follows Cody and keeps Codex usage and context limits visible.",
    detail: "Cody Usage Overlay is a local macOS utility for Codex Desktop. It follows the Cody pet, shows the remaining weekly and five-hour usage limits, estimates the active context window, and becomes freely draggable when the pet is hidden.",
    role: "Native app architecture · Codex integration · release automation",
    stack: ["Swift 6", "AppKit", "Codex app-server", "GitHub Actions"],
    highlights: ["Week · 5h · Context indicators", "Cody-aware window positioning", "Local-only data processing", "Apple Silicon release pipeline"],
    href: "https://github.com/prestige-kim/cody-usage-overlay",
    ko: {
      label: "MACOS UTILITY / 2026",
      title: "CODY USAGE OVERLAY",
      summary: "Cody를 따라다니며 Codex 사용량과 context 잔여량을 보여주는 macOS 네이티브 오버레이입니다.",
      detail: "Codex Desktop을 위한 로컬 macOS 유틸리티입니다. Cody 펫을 따라다니며 주간·5시간 사용 한도와 활성 context 잔여량을 보여주고, 펫을 숨기면 원하는 위치로 자유롭게 옮길 수 있습니다.",
      role: "Native app architecture · Codex 연동 · release 자동화",
      highlights: ["Week · 5h · Context 표시", "Cody 위치 기반 window 배치", "Local-only 데이터 처리", "Apple Silicon release pipeline"],
    },
  },
  {
    slug: "checkbd",
    index: "04",
    label: "LOCAL-FIRST HEALTH APP / 2026",
    title: "CHECKBD",
    summary: "A Korean local-first app for planning, recording, and analyzing nutrition and exercise for healthy bulking.",
    detail: "checkBD helps users set a bulking goal, follow weight trends, and turn Korean natural-language meal entries into structured nutrition records. It prioritizes protein progress while keeping uncertain quantities reviewable and reusable.",
    role: "Full-stack product development · data modeling · natural-language parsing",
    stack: ["Python", "FastAPI", "React", "SQLite"],
    highlights: ["Korean natural-language meal parsing", "Daily nutrition goals and progress", "Reusable personal unit conversions", "MFDS food-data synchronization"],
    href: "https://github.com/prestige-kim/checkBD",
    ko: {
      label: "LOCAL-FIRST HEALTH APP / 2026",
      title: "CHECKBD",
      summary: "건강한 벌크업을 위해 식단과 운동을 계획·기록·분석하는 한국어 local-first 앱입니다.",
      detail: "벌크업 목표와 체중 추세를 관리하고, 한국어 자연어 식단 입력을 구조화된 영양 기록으로 바꿉니다. 단백질 진행률을 우선 보여주면서 불확실한 수량은 확인하고 개인 환산값으로 다시 사용할 수 있게 설계했습니다.",
      role: "Full-stack product 개발 · data modeling · 자연어 parsing",
      highlights: ["한국어 자연어 식단 parsing", "하루 영양 목표와 진행률", "개인 단위 환산값 재사용", "식약처 식품 데이터 동기화"],
    },
  },
];

const researchEntries = [
  {
    index: "01",
    label: "KNOWLEDGE SYSTEM / ONGOING",
    title: "ML Paper Curator & Learning Assistant",
    summary: "A research log for turning machine learning papers into reusable knowledge.",
    detail: "The project organizes paper discovery, candidate filtering, prioritization, approval, analysis, and knowledge updates into one learning workflow.",
    highlights: ["Economy Mode for limited reading time", "Batch-based paper processing", "papers / knowledge / reports / prompts", "Learning roadmap built from connected notes"],
    href: "https://github.com/prestige-kim/Analysis_of_ML_Papers",
    ko: {
      label: "KNOWLEDGE SYSTEM / ONGOING",
      title: "ML 논문 큐레이터 & 학습 보조 시스템",
      summary: "머신러닝 논문을 다시 꺼내 쓸 수 있는 지식으로 정리하는 research log입니다.",
      detail: "paper discovery부터 후보 filtering, prioritization, approval, analysis, knowledge update까지 하나의 learning workflow로 연결합니다.",
      highlights: ["읽을 시간이 부족할 때 쓰는 Economy Mode", "Batch 단위 paper processing", "papers / knowledge / reports / prompts", "연결된 notes로 만드는 learning roadmap"],
    },
  },
];

const timelineItems: TimelineItem[] = [
  {
    id: "current",
    index: "01",
    navLabel: "Data Search",
    detailNavLabel: "Career",
    label: "CURRENT / 2026",
    title: "Data Search Intern",
    meta: "Impactive-AI · Jun 29 — Aug 28",
    noteSections: [
      {
        label: "SCOPE",
        body: "At Impactive-AI, I researched machine-readable time-series data across macroeconomics, commodities, agriculture, energy, and automotive markets.",
      },
      {
        label: "VERIFICATION",
        body: "I traced each request back to the issuing institution, then checked frequency, unit, historical coverage, and metadata. I also verified whether the source could be collected through an API, CSV, SDMX, or bulk download.",
      },
      {
        label: "OUTPUT",
        body: "The goal was to identify reproducible, analysis-ready pipelines—not just pages that mention data—while documenting access limits, costs, and fallback sources.",
      },
    ],
    ko: {
      detailNavLabel: "경력",
      label: "CURRENT / 2026",
      title: "Data Search 인턴",
      meta: "Impactive-AI · 6월 29일 — 8월 28일",
      noteSections: [
        {
          label: "조사 범위",
          body: "Impactive-AI에서 거시경제·원자재·농업·에너지·자동차 시장의 시계열 데이터를 조사했습니다.",
        },
        {
          label: "검증 방식",
          body: "각 데이터 요청을 발행기관까지 거슬러 올라가며 Frequency·Unit·Historical Coverage·Metadata를 확인했습니다. API·CSV·SDMX·Bulk Download로 실제 수집이 가능한지도 직접 검증했습니다.",
        },
        {
          label: "정리한 결과",
          body: "단순히 데이터가 ‘있다’고 소개하는 페이지를 찾는 데서 끝내지 않고, 분석에 바로 사용할 수 있는 Primary Source와 대체 경로, 접근 비용과 제약까지 정리했습니다.",
        },
      ],
    },
  },
  {
    id: "recognition",
    index: "02",
    navLabel: "Recognition",
    detailNavLabel: "Award History",
    label: "RECOGNITION",
    title: "Google AI Agent Challenge 2026",
    meta: "Excellence Award · 우수상",
    ko: { detailNavLabel: "수상 이력", label: "수상", title: "Google AI Agent Challenge 2026", meta: "Excellence Award · 우수상" },
  },
  {
    id: "education",
    index: "03",
    navLabel: "Education",
    detailNavLabel: "Education",
    label: "EDUCATION",
    title: "AI Computer Engineering",
    meta: "Handong University",
    ko: { detailNavLabel: "학력", label: "학력", title: "AI 컴퓨터공학", meta: "한동대학교" },
  },
  {
    id: "activity",
    index: "04",
    navLabel: "T-LAB",
    detailNavLabel: "Undergraduate Research",
    label: "ACTIVITY",
    title: "T-LAB",
    meta: "Technology Startup Advanced Lab",
    ko: { detailNavLabel: "학부 연구생", label: "활동", title: "T-LAB", meta: "Technology Startup Advanced Lab" },
  },
];

const siteCopy = {
  en: {
    nav: { work: "Work", timeline: "Timeline", research: "Research", archive: "Archive", about: "About", connect: "Connect", main: "Main navigation" },
    hero: { signal: "LIVE SIGNAL", status: "CURIOUS / BUILDING", scroll: "SCROLL", intro: "An AI developer exploring the space between machine learning, practical software, and better ways to solve hard problems.", korean: "AI 아이디어를 실제로 작동하는 소프트웨어로 만듭니다." },
    about: { label: "CONTEXT", title: "Bridging the gap between raw capability and human intuition.", first: "I care about the moment an abstract AI idea becomes something a person can actually use. My work starts with technical curiosity and ends with a practical question: does this make the problem easier?", second: "새로운 기술을 배우는 데서 멈추지 않고, 누군가에게 도움이 되는 형태로 구현하는 과정을 좋아합니다." },
    work: { label: "SELECTED WORK", focus: "FOCUS", focusValue: "AI · ML · PRACTICAL SYSTEMS", note: "Four pinned repositories, documented as working evidence rather than a list of tools.", cta: "VIEW PROJECT BRIEF ↗", aria: "Open details for" },
    timeline: { label: "TIMELINE", current: "CURRENT / 2026", intern: "Data Search Intern", education: "EDUCATION", major: "AI Computer Engineering", activity: "ACTIVITY", lab: "T-LAB", labDetail: "Technology Startup Advanced Lab", university: "Handong University", recognition: "RECOGNITION", award: "Google AI Agent Challenge 2026", awardDetail: "Excellence Award · 우수상", detailLabel: "DETAILS", notesLabel: "NOTES", detailsComing: "Detailed notes for this timeline entry will be added soon.", close: "Close timeline details", trigger: "Open timeline details", previous: "PREVIOUS", next: "NEXT", profileAlt: "Temporary profile image" },
    research: { label: "RESEARCH", title: "Following the signal from paper to practice.", source: "SOURCE ↗" },
    archive: { label: "ARCHIVE", recognition: "AWARD DETAIL", award: "Google AI Agent Challenge 2026", awardDetail: "Excellence Award · 우수상. A selected recognition from the archive of work and learning.", problemSolving: "PROBLEM SOLVING", practice: "A record of steady practice.", manifesto: "MANIFESTO", manifestoText: "Design is not just how it looks and feels. It is how a technical system becomes clear enough to trust." },
    connect: { label: "CONNECT", title: "Let's make", emphasis: "something useful." },
    language: { label: "Language" },
    dialog: { brief: "PROJECT BRIEF", close: "Close project details", context: "CONTEXT", pipeline: "PIPELINE", learning: "WHAT I LEARNED", role: "ROLE", stack: "STACK", signals: "KEY SIGNALS", source: "OPEN GITHUB REPOSITORY" },
    footer: { text: "© 2026 Myeongseong Kim. Engineered with curiosity.", back: "Back to top ↑" },
  },
  ko: {
    nav: { work: "Work", timeline: "Timeline", research: "Research", archive: "Archive", about: "About", connect: "Connect", main: "Main navigation" },
    hero: { signal: "LIVE SIGNAL", status: "CURIOUS / BUILDING", scroll: "SCROLL", intro: "머신러닝을 실제로 쓸 수 있는 소프트웨어로 옮기고, 어려운 문제를 더 나은 방식으로 풀어가는 AI 개발자입니다.", korean: "AI 아이디어를 실제로 작동하는 소프트웨어로 만듭니다." },
    about: { label: "CONTEXT", title: "기술의 가능성을 사람이 이해하고 쓸 수 있는 형태로 바꿉니다.", first: "추상적인 AI 아이디어가 누군가의 작업을 실제로 바꾸는 순간에 관심이 있습니다. 기술적 호기심에서 시작하지만, 마지막에는 늘 같은 질문으로 돌아옵니다. 이게 문제를 조금 더 쉽게 만드는가?", second: "새로운 기술을 배우는 데서 끝내지 않고, 직접 부딪히며 쓸모 있는 형태로 구현하는 과정을 좋아합니다." },
    work: { label: "SELECTED WORK", focus: "FOCUS", focusValue: "AI · ML · PRACTICAL SYSTEMS", note: "도구를 나열하기보다, 어떤 문제를 어떻게 풀었는지 보여주는 pinned repository 네 개를 담았습니다.", cta: "VIEW PROJECT BRIEF ↗", aria: "Open details for" },
    timeline: { label: "TIMELINE", current: "CURRENT / 2026", intern: "Data Search 인턴", education: "EDUCATION", major: "AI Computer Engineering", activity: "ACTIVITY", lab: "T-LAB", labDetail: "Technology Startup Advanced Lab", university: "한동대학교", recognition: "RECOGNITION", award: "Google AI Agent Challenge 2026", awardDetail: "Excellence Award · 우수상", detailLabel: "DETAILS", notesLabel: "NOTES", detailsComing: "이 항목에 대한 자세한 기록은 곧 업데이트할 예정입니다.", close: "Close timeline details", trigger: "Open timeline details", previous: "PREVIOUS", next: "NEXT", profileAlt: "Profile image" },
    research: { label: "RESEARCH", title: "논문에서 얻은 signal을 실제 구현으로 이어갑니다.", source: "SOURCE ↗" },
    archive: { label: "ARCHIVE", recognition: "AWARD DETAIL", award: "Google AI Agent Challenge 2026", awardDetail: "Excellence Award · 우수상. 작업과 학습의 흐름 속에 남겨둔 하나의 기록입니다.", problemSolving: "PROBLEM SOLVING", practice: "꾸준히 문제를 풀며 쌓아가는 기록입니다.", manifesto: "MANIFESTO", manifestoText: "디자인은 보기 좋은 표면만의 문제가 아닙니다. 기술 시스템을 충분히 명확하게 만들어, 사람들이 믿고 사용할 수 있게 하는 일입니다." },
    connect: { label: "CONNECT", title: "쓸모 있는 것을", emphasis: "함께 만들어봅니다." },
    language: { label: "Language" },
    dialog: { brief: "PROJECT BRIEF", close: "Close project details", context: "CONTEXT", pipeline: "PIPELINE", learning: "WHAT I LEARNED", role: "ROLE", stack: "STACK", signals: "KEY SIGNALS", source: "OPEN GITHUB REPOSITORY" },
    footer: { text: "© 2026 Myeongseong Kim. 호기심으로 설계하고, 직접 검증합니다.", back: "Back to top ↑" },
  },
} as const;

const links = [
  { label: "GitHub", value: "@prestige-kim", href: "https://github.com/prestige-kim" },
  { label: "LinkedIn", value: "myeongseong-kim", href: "https://www.linkedin.com/in/myeongseong-kim-b87038402" },
  { label: "Email", value: "proudchris@icloud.com", href: "mailto:proudchris@icloud.com" },
];

type Star = {
  x: number;
  y: number;
  radius: number;
  depth: number;
  twinkle: number;
  phase: number;
  hue: number;
};

type Meteor = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  life: number;
  maxLife: number;
};

function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let lastTime = 0;
    let nextMeteorAt = 3200;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    const stars: Star[] = [];
    const meteors: Meteor[] = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
    const wrap = (value: number, max: number) => ((value % max) + max) % max;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      stars.length = 0;
      const starCount = Math.min(260, Math.max(110, Math.floor((width * height) / 7600)));
      for (let index = 0; index < starCount; index += 1) {
        const x = Math.random() * width;
        const inMilkyWay = Math.random() < 0.74;
        const bandCenter = height * 0.46 - (x - width * 0.5) * 0.19;
        stars.push({
          x,
          y: inMilkyWay ? bandCenter + randomBetween(-height * 0.22, height * 0.22) : Math.random() * height,
          radius: randomBetween(0.35, 1.45),
          depth: randomBetween(0.25, 1),
          twinkle: randomBetween(0.7, 2.2),
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() < 0.78 ? 0 : Math.random() < 0.5 ? 1 : 2,
        });
      }
    };

    const updatePointer = (event: globalThis.PointerEvent) => {
      pointerTargetX = (event.clientX / width - 0.5) * 2;
      pointerTargetY = (event.clientY / height - 0.5) * 2;
    };

    const drawNebula = () => {
      context.save();
      context.translate(width / 2, height * 0.46);
      context.rotate(-0.19);
      const nebula = context.createLinearGradient(0, -height * 0.25, 0, height * 0.25);
      nebula.addColorStop(0, "rgba(110, 105, 255, 0)");
      nebula.addColorStop(0.42, "rgba(105, 122, 255, 0.025)");
      nebula.addColorStop(0.5, "rgba(190, 162, 255, 0.085)");
      nebula.addColorStop(0.58, "rgba(105, 122, 255, 0.025)");
      nebula.addColorStop(1, "rgba(110, 105, 255, 0)");
      context.fillStyle = nebula;
      context.fillRect(-width, -height * 0.38, width * 2, height * 0.76);
      context.restore();
    };

    const draw = (time: number) => {
      const elapsed = time / 1000;
      const delta = Math.min(0.05, (time - lastTime) / 1000 || 0);
      lastTime = time;
      pointerX += (pointerTargetX - pointerX) * 0.035;
      pointerY += (pointerTargetY - pointerY) * 0.035;

      context.clearRect(0, 0, width, height);
      drawNebula();

      stars.forEach((star) => {
        const driftX = elapsed * (3 + star.depth * 8);
        const driftY = Math.sin(elapsed * 0.08 + star.phase) * star.depth * 3;
        const x = wrap(star.x + driftX + pointerX * star.depth * 12, width);
        const y = wrap(star.y + driftY + pointerY * star.depth * 8, height);
        const alpha = 0.2 + star.depth * 0.5 + Math.sin(elapsed * star.twinkle + star.phase) * 0.16;
        const color = star.hue === 1 ? "190, 215, 255" : star.hue === 2 ? "201, 178, 255" : "235, 242, 255";
        context.beginPath();
        context.fillStyle = `rgba(${color}, ${Math.max(0.08, alpha)})`;
        context.arc(x, y, star.radius * (0.7 + star.depth * 0.7), 0, Math.PI * 2);
        context.fill();
      });

      if (!reducedMotion && time > nextMeteorAt) {
        meteors.push({
          x: randomBetween(width * 0.25, width * 0.85),
          y: randomBetween(-height * 0.12, height * 0.36),
          velocityX: randomBetween(260, 420),
          velocityY: randomBetween(100, 180),
          life: 0,
          maxLife: randomBetween(0.65, 1.15),
        });
        nextMeteorAt = time + randomBetween(5200, 9800);
      }

      meteors.forEach((meteor) => {
        meteor.life += delta;
        meteor.x += meteor.velocityX * delta;
        meteor.y += meteor.velocityY * delta;
        const progress = meteor.life / meteor.maxLife;
        const opacity = Math.sin(Math.min(1, progress) * Math.PI);
        const tail = 55 + progress * 65;
        const gradient = context.createLinearGradient(meteor.x, meteor.y, meteor.x - tail, meteor.y - tail * 0.38);
        gradient.addColorStop(0, `rgba(224, 244, 255, ${opacity * 0.9})`);
        gradient.addColorStop(1, "rgba(169, 151, 255, 0)");
        context.beginPath();
        context.strokeStyle = gradient;
        context.lineWidth = 1.5;
        context.moveTo(meteor.x, meteor.y);
        context.lineTo(meteor.x - tail, meteor.y - tail * 0.38);
        context.stroke();
      });
      for (let index = meteors.length - 1; index >= 0; index -= 1) {
        if (meteors[index].life > meteors[index].maxLife) meteors.splice(index, 1);
      }

      if (!reducedMotion && !document.hidden) frame = requestAnimationFrame(draw);
      else frame = 0;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }

      lastTime = performance.now();
      if (!reducedMotion && frame === 0) frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    draw(0);
    if (!reducedMotion && !document.hidden) frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", updatePointer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />;
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [activeSection, setActiveSection] = useState("work");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedTimelineItem, setSelectedTimelineItem] = useState<TimelineItem | null>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const navigationFrameRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const t = siteCopy[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-24% 0px -58% 0px", threshold: [0, 0.15, 0.4] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("has-motion");

    const updateScrollProgress = () => {
      if (scrollFrameRef.current !== null) return;

      scrollFrameRef.current = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        progressBarRef.current?.style.setProperty("width", `${Math.min(100, Math.max(0, progress * 100))}%`);
        scrollFrameRef.current = null;
      });
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    return () => {
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => revealObserver.observe(element));
    return () => revealObserver.disconnect();
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const scrollToSection = useCallback((id: string, updateHash = true) => {
    const target = document.getElementById(id);
    if (!target) return;

    if (navigationFrameRef.current !== null) cancelAnimationFrame(navigationFrameRef.current);

    const headerOffset = window.innerWidth <= 800 ? 74 : 80;
    const targetY = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerOffset);
    const startY = window.scrollY;
    const distance = targetY - startY;

    if (updateHash && window.location.hash !== `#${id}`) {
      window.history.pushState(null, "", `#${id}`);
    }

    if (Math.abs(distance) < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, targetY);
      navigationFrameRef.current = null;
      return;
    }

    const duration = Math.min(900, Math.max(350, Math.abs(distance) * 0.35));
    const startTime = performance.now();
    const animate = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) navigationFrameRef.current = requestAnimationFrame(animate);
      else navigationFrameRef.current = null;
    };

    navigationFrameRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const cancelNavigation = () => {
      if (navigationFrameRef.current !== null) {
        cancelAnimationFrame(navigationFrameRef.current);
        navigationFrameRef.current = null;
      }
    };

    const handlePopState = () => scrollToSection(window.location.hash.slice(1) || "top", false);
    window.addEventListener("wheel", cancelNavigation, { passive: true });
    window.addEventListener("touchstart", cancelNavigation, { passive: true });
    window.addEventListener("popstate", handlePopState);

    const initialHash = window.location.hash.slice(1);
    if (initialHash) requestAnimationFrame(() => scrollToSection(initialHash, false));

    return () => {
      cancelNavigation();
      window.removeEventListener("wheel", cancelNavigation);
      window.removeEventListener("touchstart", cancelNavigation);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [scrollToSection]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    const updatePointer = (event: globalThis.PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
        document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
      });
    };

    window.addEventListener("pointermove", updatePointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", updatePointer);
    };
  }, []);

  useEffect(() => {
    const handleProjectHistory = () => {
      const slug = window.location.hash.startsWith("#project/") ? window.location.hash.slice("#project/".length) : "";
      setSelectedProject(projects.find((project) => project.slug === slug) ?? null);
    };

    handleProjectHistory();
    window.addEventListener("popstate", handleProjectHistory);
    window.addEventListener("hashchange", handleProjectHistory);
    return () => {
      window.removeEventListener("popstate", handleProjectHistory);
      window.removeEventListener("hashchange", handleProjectHistory);
    };
  }, []);

  useEffect(() => {
    if (!selectedProject && !selectedTimelineItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selectedTimelineItem) setSelectedTimelineItem(null);
      else window.history.back();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProject, selectedTimelineItem]);

  const handleCardPointerMove = (event: PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    const rotateY = (x - 50) / 18;
    const rotateX = (50 - y) / 18;
    event.currentTarget.style.setProperty("--card-x", `${x}%`);
    event.currentTarget.style.setProperty("--card-y", `${y}%`);
    event.currentTarget.style.setProperty("--card-rotate-x", `${rotateX}deg`);
    event.currentTarget.style.setProperty("--card-rotate-y", `${rotateY}deg`);
  };

  const resetCardPointer = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--card-x");
    event.currentTarget.style.removeProperty("--card-y");
    event.currentTarget.style.removeProperty("--card-rotate-x");
    event.currentTarget.style.removeProperty("--card-rotate-y");
  };

  const openProject = (project: Project) => {
    setSelectedProject(project);
    window.history.pushState(null, "", `#project/${project.slug}`);
  };

  const closeProject = () => {
    if (window.location.hash.startsWith("#project/")) window.history.back();
    else setSelectedProject(null);
  };

  const openTimelineItem = (item: TimelineItem) => setSelectedTimelineItem(item);
  const closeTimelineItem = () => setSelectedTimelineItem(null);
  const navigateTimeline = (direction: -1 | 1) => {
    if (!selectedTimelineItem) return;
    const currentIndex = timelineItems.findIndex((item) => item.id === selectedTimelineItem.id);
    const nextIndex = (currentIndex + direction + timelineItems.length) % timelineItems.length;
    setSelectedTimelineItem(timelineItems[nextIndex]);
  };

  const selectedProjectCopy = selectedProject
    ? language === "ko"
      ? { ...selectedProject, ...selectedProject.ko }
      : selectedProject
    : null;
  const selectedTimelineCopy = selectedTimelineItem
    ? language === "ko"
      ? selectedTimelineItem.ko
      : selectedTimelineItem
    : null;
  const selectedTimelineIndex = selectedTimelineItem ? timelineItems.findIndex((item) => item.id === selectedTimelineItem.id) : -1;
  const previousTimelineItem = selectedTimelineIndex >= 0 ? timelineItems[(selectedTimelineIndex - 1 + timelineItems.length) % timelineItems.length] : null;
  const nextTimelineItem = selectedTimelineIndex >= 0 ? timelineItems[(selectedTimelineIndex + 1) % timelineItems.length] : null;
  const previousTimelineCopy = previousTimelineItem ? language === "ko" ? previousTimelineItem.ko : previousTimelineItem : null;
  const nextTimelineCopy = nextTimelineItem ? language === "ko" ? nextTimelineItem.ko : nextTimelineItem : null;

  const handleSectionNavigation = useCallback((event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    event.preventDefault();
    closeMenu();
    scrollToSection(href.slice(1));
  }, [closeMenu, scrollToSection]);

  return (
    <main>
      <Starfield />
      <header className="kinetic-header">
        <div className="header-inner">
          <a className="kinetic-mark" href="#top" onClick={(event) => handleSectionNavigation(event, "#top")} aria-label="Myeongseong Kim home">MK.</a>
          <nav className={menuOpen ? "kinetic-nav is-open" : "kinetic-nav"} aria-label={t.nav.main}>
            {navItems.map((item) => (
              <a
                className={activeSection === item.href.slice(1) ? "is-active" : ""}
                href={item.href}
                key={item.key}
                onClick={(event) => handleSectionNavigation(event, item.href)}
                aria-current={activeSection === item.href.slice(1) ? "page" : undefined}
              >
                {t.nav[item.key]}
              </a>
            ))}
            <a
              className={activeSection === "connect" ? "mobile-connect is-active" : "mobile-connect"}
              href="#connect"
              onClick={(event) => handleSectionNavigation(event, "#connect")}
              aria-current={activeSection === "connect" ? "page" : undefined}
            >
              {t.nav.connect}
            </a>
          </nav>
          <a className="header-connect" href="#connect" onClick={(event) => handleSectionNavigation(event, "#connect")}>{t.nav.connect}</a>
          <div className="language-switcher" role="group" aria-label={t.language.label}>
            <button type="button" className={language === "en" ? "is-active" : ""} onClick={() => setLanguage("en")} aria-pressed={language === "en"}>EN</button>
            <span aria-hidden="true">/</span>
            <button type="button" className={language === "ko" ? "is-active" : ""} onClick={() => setLanguage("ko")} aria-pressed={language === "ko"}>KR</button>
          </div>
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation">
            <span>{menuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </header>
      <div className="scroll-progress" aria-hidden="true">
        <span ref={progressBarRef} />
      </div>

      <section className="kinetic-hero" id="top">
        <div className="hero-frame">
          <div className="hero-content reveal-on-load">
            <p className="mono-label">MYEONGSEONG KIM <span>/</span> 김명성</p>
            <h1>{language === "ko" ? <>AI로 유용한<br />것을 만듭니다.</> : <>Building useful<br />things with <em>AI.</em></>}</h1>
            <p className="hero-intro">{t.hero.intro}</p>
            <p className="hero-korean">{t.hero.korean}</p>
          </div>
          <div className="hero-signal" aria-hidden="true">
            <div className="signal-orbit"><span /></div>
            <div className="signal-copy">
              <span className="mono-label">{t.hero.signal}</span>
              <strong>{t.hero.status}</strong>
            </div>
          </div>
          <div className="hero-footer-note">
            <span className="mono-label">{t.hero.scroll}</span>
            <span className="scroll-arrow" aria-hidden="true">↓</span>
          </div>
        </div>
      </section>

      <section className="kinetic-section context-section" id="about" data-reveal>
        <div className="section-grid">
          <div className="section-label"><span>01</span> {"//"} {t.about.label}</div>
          <div className="section-main">
            <h2>{t.about.title}</h2>
            <div className="copy-columns">
              <p>{t.about.first}</p>
              <p>{t.about.second}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="kinetic-section work-section" id="work" data-reveal>
        <div className="section-rule-label"><span>02</span> {"//"} {t.work.label}</div>
        <div className="project-grid">
          {projects.map((project) => {
            const projectCopy = language === "ko" ? project.ko : project;
            return (
              <button
                className="kinetic-card project-card"
                key={project.slug}
                type="button"
                onClick={() => openProject(project)}
                onPointerMove={handleCardPointerMove}
                onPointerLeave={resetCardPointer}
                aria-label={`${t.work.aria}: ${project.title}`}
              >
                <span className="card-peel" aria-hidden="true" />
                <div className="card-topline">
                  <span className="mono-label">{project.index}</span>
                  <span className="card-tag">{projectCopy.label}</span>
                </div>
                <div className="card-bottomline">
                  <h3>{project.title}</h3>
                  <p>{projectCopy.summary}</p>
                  <span className="project-card-cta">{t.work.cta}</span>
                </div>
              </button>
            );
          })}
        </div>
        <div className="work-signal">
          <span className="mono-label"><span>{t.work.focus}</span> / {t.work.focusValue}</span>
          <p>{t.work.note}</p>
        </div>
      </section>

      <section className="kinetic-section timeline-section" id="timeline" data-reveal>
        <div className="section-grid">
          <div className="timeline-sidebar">
            <div className="section-label"><span>03</span> {"//"} {t.timeline.label}</div>
            <figure className="timeline-portrait" data-reveal>
              <div className="portrait-frame">
                {/* GitHub Pages serves this static asset directly. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/profile/temporary-profile.jpg" alt={t.timeline.profileAlt} />
              </div>
              <figcaption className="timeline-portrait-caption">Chris, 김명성</figcaption>
            </figure>
          </div>
          <div className="section-main">
            <div className="timeline-list">
              {timelineItems.map((item) => {
                const itemCopy = language === "ko" ? item.ko : item;
                return (
                  <button
                    className="timeline-row timeline-trigger"
                    data-reveal
                    key={item.id}
                    type="button"
                    onClick={() => openTimelineItem(item)}
                    aria-label={`${t.timeline.trigger}: ${itemCopy.title}`}
                  >
                    <span className="mono-label">{itemCopy.label}</span>
                    <div><strong>{itemCopy.title}</strong><small>{itemCopy.meta}</small></div>
                    <span className="timeline-row-arrow" aria-hidden="true">↗</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="kinetic-section research-section" id="research" data-reveal>
        <div className="section-grid">
          <div className="section-label"><span>04</span> {"//"} {t.research.label}</div>
          <div className="section-main">
            <h2>{t.research.title}</h2>
            <div className="research-list">
              {researchEntries.map((entry) => {
                const entryCopy = language === "ko" ? entry.ko : entry;
                return (
                <article className="research-entry" key={entry.title}>
                  <div className="research-entry-topline">
                    <span className="mono-label">{entry.index} / {entryCopy.label}</span>
                    <a href={entry.href} target="_blank" rel="noreferrer">{t.research.source}</a>
                  </div>
                  <h3>{entryCopy.title}</h3>
                  <p>{entryCopy.summary}</p>
                  <p className="research-detail">{entryCopy.detail}</p>
                  <ul>
                    {entryCopy.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="kinetic-section archive-section" id="archive" data-reveal>
        <div className="archive-grid">
          <div className="section-label"><span>05</span> {"//"} {t.archive.label}</div>
          <div className="archive-content">
            <div className="archive-block" data-reveal>
              <span className="mono-label">{t.archive.recognition}</span>
              <strong>{t.archive.award}</strong>
              <p className="archive-detail">{t.archive.awardDetail}</p>
            </div>
            <div className="archive-block" data-reveal>
              <span className="mono-label">{t.archive.problemSolving}</span>
              <strong>Solved.ac — Gold V</strong>
              <small>{t.archive.practice}</small>
            </div>
            <div className="archive-block archive-note" data-reveal>
              <span className="mono-label">{t.archive.manifesto}</span>
              <p>{t.archive.manifestoText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="connect-panel" id="connect">
        <div className="connect-panel-inner">
          <div>
            <span className="mono-label">06 {"//"} {t.connect.label}</span>
            <h2>{t.connect.title}<br /><em>{t.connect.emphasis}</em></h2>
          </div>
          <div className="connect-links">
            {links.map((link) => (
              <a href={link.href} key={link.label} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noreferrer" : undefined}>
                <span>{link.label}</span>
                <strong>{link.value}</strong>
                <i>↗</i>
              </a>
            ))}
          </div>
        </div>
      </section>

      {selectedTimelineItem && selectedTimelineCopy && (
        <div className="timeline-focus-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeTimelineItem(); }}>
          <section className="timeline-focus-panel" role="dialog" aria-modal="true" aria-labelledby="timeline-focus-title">
            <div className="timeline-focus-header">
              <span className="mono-label"><span>03</span> {"//"} {t.timeline.label}</span>
              <button type="button" className="project-dialog-close" onClick={closeTimelineItem} aria-label={t.timeline.close}>×</button>
            </div>
            <div className="timeline-focus-body">
              <figure className="timeline-focus-portrait">
                <div className="portrait-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/profile/temporary-profile.jpg" alt={t.timeline.profileAlt} />
                </div>
                <figcaption className="timeline-portrait-caption">Chris, 김명성</figcaption>
              </figure>
              <div className="timeline-focus-copy">
                <div className="timeline-focus-copy-grid">
                  <div>
                    <span className="mono-label"><span>{selectedTimelineItem.index}</span> / {selectedTimelineCopy.label}</span>
                    <div className="timeline-focus-heading">
                      <h2 id="timeline-focus-title">{selectedTimelineCopy.title}</h2>
                      <p className="timeline-focus-meta">{selectedTimelineCopy.meta}</p>
                    </div>
                    <div className={selectedTimelineCopy.noteSections ? "timeline-focus-detail timeline-focus-notes" : "timeline-focus-detail"}>
                    <span className="mono-label">{selectedTimelineCopy.noteSections ? t.timeline.notesLabel : t.timeline.detailLabel}</span>
                    {selectedTimelineCopy.noteSections ? (
                      <div className="timeline-note-list">
                        {selectedTimelineCopy.noteSections.map((section) => (
                          <article className="timeline-note" key={section.label}>
                            <h3>{section.label}</h3>
                            <p>{section.body}</p>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p>{t.timeline.detailsComing}</p>
                    )}
                    </div>
                  </div>
                  {selectedTimelineItem.id === "current" && (
                    <div className="timeline-focus-company">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/profile/impactive-ai-logo.png" alt="Impactive-AI logo" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="timeline-focus-nav" aria-label="Timeline item navigation">
              <button type="button" onClick={() => navigateTimeline(-1)} aria-label={previousTimelineCopy ? `${t.timeline.trigger}: ${previousTimelineCopy.detailNavLabel}` : t.timeline.previous}><span aria-hidden="true">←</span> {previousTimelineCopy?.detailNavLabel}</button>
              <span>{selectedTimelineCopy.detailNavLabel} · {selectedTimelineItem.index} / 04</span>
              <button type="button" onClick={() => navigateTimeline(1)} aria-label={nextTimelineCopy ? `${t.timeline.trigger}: ${nextTimelineCopy.detailNavLabel}` : t.timeline.next}>{nextTimelineCopy?.detailNavLabel} <span aria-hidden="true">→</span></button>
            </div>
          </section>
        </div>
      )}

      {selectedProject && (
        <div className="project-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeProject(); }}>
          <section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
            <div className="project-dialog-header">
              <span className="mono-label"><span>{selectedProject.index}</span> {"//"} {t.dialog.brief}</span>
              <button type="button" className="project-dialog-close" onClick={closeProject} aria-label={t.dialog.close}>×</button>
            </div>
            <div className="project-dialog-body">
              <span className="mono-label">{selectedProjectCopy?.label}</span>
              <h2 id="project-dialog-title">{selectedProjectCopy?.title}</h2>
              <p className="project-dialog-lede">{selectedProjectCopy?.detail}</p>
              {selectedProjectCopy?.story && (
                <div className="project-dialog-story">
                  <span className="mono-label">{t.dialog.context}</span>
                  <p>{selectedProjectCopy.story}</p>
                </div>
              )}
              {selectedProjectCopy?.pipeline && (
                <div className="project-dialog-pipeline">
                  <span className="mono-label">{t.dialog.pipeline}</span>
                  <ol>
                    {selectedProjectCopy.pipeline.map((step, index) => (
                      <li key={step}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{step}</strong>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {selectedProjectCopy?.learning && (
                <div className="project-dialog-learning">
                  <span className="mono-label">{t.dialog.learning}</span>
                  <p>{selectedProjectCopy.learning}</p>
                </div>
              )}
              <div className="project-dialog-meta">
                <div>
                  <span className="mono-label">{t.dialog.role}</span>
                  <strong>{selectedProjectCopy?.role}</strong>
                </div>
                <div>
                  <span className="mono-label">{t.dialog.stack}</span>
                  <strong>{selectedProject.stack.join(" · ")}</strong>
                </div>
              </div>
              <div className="project-dialog-highlights">
                <span className="mono-label">{t.dialog.signals}</span>
                <ul>
                  {selectedProjectCopy?.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
              <a className="project-dialog-source" href={selectedProject.href} target="_blank" rel="noreferrer">
                {t.dialog.source} <span>↗</span>
              </a>
            </div>
          </section>
        </div>
      )}

      <footer className="kinetic-footer">
        <div>
          <a className="kinetic-mark footer-mark" href="#top" onClick={(event) => handleSectionNavigation(event, "#top")}>MK.</a>
          <p>{t.footer.text}</p>
        </div>
        <a href="#top" onClick={(event) => handleSectionNavigation(event, "#top")}>{t.footer.back}</a>
      </footer>
    </main>
  );
}
