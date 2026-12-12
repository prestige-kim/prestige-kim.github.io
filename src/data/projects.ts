import type { Localized } from '../ui'

export type Story = {
  name: string
  field: string
  summary: Localized
  question: Localized
  method: Localized
  outcome: Localized
  tools: string[]
  demo?: string
}

export const stories: Record<string, Story> = {
  SPOTLINE_statistical_analysis_model: {
    name: 'SPOTLINE',
    field: 'Machine learning',
    summary: {
      ko: '오늘 영업이 끝나면 내일 식당에 올 손님 수를 예측합니다.',
      en: 'A forecast of tomorrow’s foot traffic, ready at closing time.',
    },
    question: {
      ko: '한 달치 방문 기록으로 내일 손님 수를 어디까지 예측할 수 있을까요?',
      en: 'How much can one month of restaurant visits tell us about tomorrow?',
    },
    method: {
      ko: 'SPOTLINE 팀에서 방문객 예측 모델을 맡았습니다. 내일의 체류 시간처럼 예측 시점에 알 수 없는 정보는 빼고, 오늘 방문객 수와 내일의 요일·날씨 예보를 남겼습니다. 표본이 작아 Ridge 회귀를 선택했고, 5겹 교차 검증으로 규제 강도를 정했습니다.',
      en: 'I built the forecasting model for SPOTLINE. At closing time we know today’s visitors, tomorrow’s day of the week and the weather forecast. We can’t know tomorrow’s dwell times, so I excluded them. With this small sample I chose ridge regression and tuned regularization with five-fold cross-validation.',
    },
    outcome: {
      ko: '23일치로 학습하고 6일치로 평가했습니다. 테스트에서 하루 평균 절대 오차는 5.96명, 결정계수는 0.6552였습니다. SPOTLINE은 2026 Google AI Agent Challenge에서 우수상을 받았습니다.',
      en: 'The model trained on 23 days. Across six test days it had a mean absolute error of 5.96 visitors and an R² of 0.6552. SPOTLINE won an Excellence Award at the 2026 Google AI Agent Challenge.',
    },
    tools: ['Python', 'pandas', 'scikit-learn', 'Jupyter'],
  },
  CV_Term_Project: {
    name: 'Shirt Finder',
    field: 'Computer vision',
    summary: {
      ko: '영상 속 옷을 추적해 상품 사진과 대조합니다.',
      en: 'Tracking a shirt in video and matching it against product photos.',
    },
    question: {
      ko: '사람이 돌아서거나 옷의 프린트가 가려져도 같은 옷을 알아볼 수 있을까요?',
      en: 'Can a camera keep track of a shirt when the wearer turns away?',
    },
    method: {
      ko: 'YOLOv5n으로 사람을 찾고 SegFormer로 상의 영역을 분리했습니다. 프린트와 무늬의 특징점은 ORB로, 색상 분포는 Lab 색 공간에서 비교합니다. 한 장의 판정에 매달리지 않도록 최근 네 프레임 중 세 번 이상 같은 상품이 나와야 매칭을 표시합니다.',
      en: 'YOLOv5n locates a person and SegFormer isolates the shirt. I compare patterns with ORB keypoints and compare colors in Lab space. A match has to agree in three of the four most recent frames before it appears on screen.',
    },
    outcome: {
      ko: '추적 ID와 색상이 유지되면 회전 중에도 최대 1.5초간 결과를 유지합니다. 여러 사람이 동시에 보이면 판정을 멈춥니다. 프레임별 결과는 TSV로 내보내 검토할 수 있습니다.',
      en: 'When the track and color agree, the label persists for up to 1.5 seconds during a turn. Matching pauses when several people appear. A TSV export lets me review decisions frame by frame.',
    },
    tools: ['C++', 'OpenCV', 'YOLOv5n', 'SegFormer', 'Node.js'],
  },
  DoIt: {
    name: 'DoIt',
    field: 'macOS app',
    summary: {
      ko: '맥의 노치에서 할 일과 학교 과제 마감을 한눈에 확인합니다.',
      en: 'A Mac task list and assignment calendar tucked into the notch.',
    },
    question: {
      ko: '작업 창을 가리지 않고 다음 과제의 마감일을 확인할 방법은 없을까요?',
      en: 'Can I check an assignment deadline without leaving the window I’m working in?',
    },
    method: {
      ko: '마우스를 화면 위쪽으로 옮기면 열리는 작은 할 일 목록을 만들었습니다. 바로 그 자리에서 항목을 추가하거나 완료하고, 날짜별 편집이 필요할 때만 달력을 엽니다. 학교 과제는 원하는 사람만 LMS 캘린더 피드를 연결해 볼 수 있습니다.',
      en: 'Moving the pointer to the top of the display reveals a compact task list. I can add or finish a task there and open the calendar for date-based edits. An optional LMS calendar feed brings assignment deadlines into the same list.',
    },
    outcome: {
      ko: '노치가 없는 주 디스플레이에서도 동작합니다. 마감 당일 알림과 검색을 지원하며, macOS 14 이상에서 사용할 수 있도록 배포했습니다.',
      en: 'The app also works on a primary display without a notch. It supports search and due-day reminders and is available for macOS 14 and later.',
    },
    tools: ['Swift', 'macOS', 'iCalendar'],
    demo: 'https://prestige-kim.github.io/DoIt/',
  },
  'claude-mods': {
    name: 'claude-mods',
    field: 'Developer tools',
    summary: {
      ko: 'Claude Code의 작업 상태와 사용량을 픽셀 연구실로 옮겼습니다.',
      en: 'A pixel-art lab that reflects Claude Code’s activity and usage.',
    },
    question: {
      ko: '개발 도구가 일하고 있는지, 쉬고 있는지 곁눈질만으로 알 수 있을까요?',
      en: 'Can a glance tell me whether my coding assistant is still working?',
    },
    method: {
      ko: '낮과 밤에 따라 배경이 바뀌는 black-lab 테마와 lab-monitor 패널을 만들었습니다. 작업 중에는 픽셀 캐릭터가 책상에 앉아 일하고, 대기 중에는 등받이에 기대어 쉽니다.',
      en: 'I made black-lab, a theme that shifts from lilac to near-black, and lab-monitor, a status pane. A pixel character leans into the desk while Claude works and sits back when it is idle.',
    },
    outcome: {
      ko: 'Claude Code 응답에 포함된 한도 정보를 활용해 5시간·주간 사용량과 컨텍스트를 표시합니다. Mac에서는 CPU와 메모리, 네트워크, 배터리도 함께 볼 수 있습니다.',
      en: 'The pane reads usage limits included in Claude Code’s responses. It displays five-hour and weekly usage alongside context. On a Mac, it can also show CPU, memory, network and battery readings.',
    },
    tools: ['TypeScript', 'Claude Code', 'macOS'],
  },
}
