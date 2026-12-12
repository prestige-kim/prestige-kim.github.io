// GitHub pins control selection and order. These notes explain the work behind each repository.
export const projects = {
  SPOTLINE_statistical_analysis_model: {
    title: 'SPOTLINE',
    image: 'spotline.webp',
    tags: ['Python', 'scikit-learn', 'Pandas'],
    ko: {
      summary: '방문 기록과 날씨 예보로 식당의 다음 날 손님 수를 예측합니다.',
      question: '내일 몇 명의 손님을 맞을까?',
      story:
        '식당이 다음 날 영업을 준비할 수 있도록 SPOTLINE 팀에서 방문객 예측 모델을 맡았습니다. 영업을 마친 시점에 알 수 있는 오늘의 방문객 수, 내일의 기온과 날씨 예보, 주말 여부를 사용했습니다. 내일 영업이 끝나야 집계되는 체류 시간과 대기 시간은 제외했습니다.',
      result:
        '23일치 기록으로 릿지 회귀 모델을 학습하고 별도로 남긴 6일간의 방문객 수와 비교했습니다. 이 기간의 하루 평균 절대 오차는 5.96명이었습니다.',
      note: 'Google AI Agent Challenge 2026 우수상',
    },
    en: {
      summary: 'Forecasting next-day restaurant visits from traffic history and weather forecasts.',
      question: 'How many guests should we prepare for tomorrow?',
      story:
        'I built the visitor forecasting model for the SPOTLINE team. It uses information available by closing time, including today’s headcount, tomorrow’s weather forecast and whether it’s a weekend. I excluded future signals like tomorrow’s wait times.',
      result:
        'I trained a ridge regression model on 23 days of data. On the six days held out for testing, predictions differed from actual visits by an average of 5.96 people in absolute terms.',
      note: 'Excellence Award · Google AI Agent Challenge 2026',
    },
  },
  CV_Term_Project: {
    title: 'Shirt Finder',
    image: 'shirt.webp',
    tags: ['C++', 'OpenCV', 'YOLOv5n', 'SegFormer'],
    ko: {
      summary: '영상 속 옷의 색상과 무늬를 상품 사진과 비교해 같은 상의를 찾습니다.',
      question: '영상에 나온 옷을 사진으로 찾을 수 있을까?',
      story:
        '카메라나 저장된 영상에서 사람을 찾고 상의 영역만 분리합니다. 직접 등록한 사진이나 검색한 상품 사진과 무늬의 특징점, 색상 분포를 비교합니다.',
      result:
        '한 장면의 우연한 일치를 줄이기 위해 최근 네 프레임 중 세 프레임에서 같은 옷을 확인했을 때 결과를 표시합니다. 영상은 로컬 C++ 프로그램에서 분석합니다.',
    },
    en: {
      summary: 'Matching shirts in videos to product photos by color and print.',
      question: 'Can a product photo identify a shirt in a video?',
      story:
        'Shirt Finder detects a person and isolates the shirt in a live camera feed or saved video. It compares local features and color distributions with reference photos and product images.',
      result:
        'To filter out chance matches, it requires the same candidate in three of the last four frames. A local C++ worker handles the video analysis.',
    },
  },
  DoIt: {
    title: 'DoIt',
    image: 'doit.png',
    tags: ['Swift', 'macOS'],
    demo: 'https://prestige-kim.github.io/DoIt/',
    ko: {
      summary: 'Mac 화면 상단에서 오늘 할 일과 LMS 과제 마감일을 함께 확인합니다.',
      question: '과제 마감일을 어디에 두면 잊지 않을까?',
      story:
        '개인 일정 옆에서 수업 과제도 바로 확인할 수 있도록 Mac의 노치에 할 일 목록을 넣었습니다. LMS 캘린더를 연결하면 과제와 마감일을 다시 입력할 필요가 없습니다.',
      result: '목록에서 마감까지 남은 날짜를 확인하고, 캘린더에서 한 달 일정을 살펴볼 수 있습니다.',
    },
    en: {
      summary: 'A task list and course deadlines in the Mac notch.',
      question: 'Where can deadlines stay in sight?',
      story:
        'I put a task list in the Mac notch so course assignments are visible alongside personal reminders. Connecting the LMS calendar saves retyping each deadline.',
      result:
        'The list counts down to each deadline. The calendar gives a monthly view of upcoming work.',
    },
  },
  'claude-mods': {
    title: 'claude-mods',
    image: 'lab.svg',
    tags: ['TypeScript', 'Claude Code'],
    ko: {
      summary: 'Claude Code의 사용량과 작업 상태를 보여주는 컴퓨터실 테마와 대시보드입니다.',
      question: '작업이 끝났는지 한눈에 알아볼 수 있을까?',
      story:
        'Claude Code에 컴퓨터실을 배경으로 한 테마와 사용량 대시보드를 만들었습니다. 작업 중에는 픽셀 캐릭터가 책상에 앉아 일하고, 대기 중에는 의자에 기대어 쉽니다.',
      result:
        '5시간 및 주간 사용량, 컨텍스트 잔량을 표시합니다. Mac에서는 CPU와 메모리, 배터리 상태도 확인할 수 있습니다.',
    },
    en: {
      summary: 'A computer lab theme and usage dashboard for Claude Code.',
      question: 'How do you see when an agent has finished?',
      story:
        'I built a computer lab theme and dashboard for Claude Code. A pixel character works at a desk while Claude is busy and leans back when the session goes idle.',
      result:
        'The dashboard shows five-hour and weekly usage and context capacity. On macOS it also displays CPU, memory and battery status.',
    },
  },
}
