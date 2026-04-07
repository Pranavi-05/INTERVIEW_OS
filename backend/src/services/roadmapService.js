import { coreSubjects, dsaCurriculum, dsaTopics, systemDesignTopics } from "../data/seedData.js";

function rotate(list, index, length) {
  const output = [];
  for (let i = 0; i < length; i += 1) {
    output.push(list[(index + i) % list.length]);
  }
  return output;
}

function pickProblems(problemRows, practiceTopics, difficultyTrack, fallbackTopics = []) {
  const picked = [];
  const used = new Set();

  difficultyTrack.forEach((difficulty) => {
    const match = problemRows.find(
      (problem) =>
        !used.has(problem.id) &&
        practiceTopics.includes(problem.topic) &&
        problem.difficulty === difficulty
    );

    if (match) {
      used.add(match.id);
      picked.push(match);
    }
  });

  if (picked.length < 2) {
    problemRows
      .filter(
        (problem) =>
          !used.has(problem.id) &&
          practiceTopics.includes(problem.topic)
      )
      .slice(0, 3 - picked.length)
      .forEach((problem) => {
        used.add(problem.id);
        picked.push(problem);
      });
  }

  if (picked.length < 2) {
    problemRows
      .filter(
        (problem) =>
          !used.has(problem.id) &&
          [...practiceTopics, ...fallbackTopics].includes(problem.topic)
      )
      .slice(0, 3 - picked.length)
      .forEach((problem) => {
        used.add(problem.id);
        picked.push(problem);
      });
  }

  return picked;
}

function buildExpandedCurriculum() {
  return dsaCurriculum.flatMap((lesson) =>
    Array.from({ length: lesson.days }, (_, index) => ({
      ...lesson,
      dayInLesson: index + 1,
      lessonDays: lesson.days
    }))
  );
}

function buildDifficultyTrack(dayInLesson, lessonDays) {
  const progress = dayInLesson / lessonDays;
  if (progress <= 0.34) {
    return ["Easy", "Easy", "Medium"];
  }
  if (progress <= 0.67) {
    return ["Easy", "Medium", "Medium"];
  }
  return ["Medium", "Medium", "Hard"];
}

export function buildRoadmap(problemRows, coreRows, designRows) {
  const plans = [];
  const expandedCurriculum = buildExpandedCurriculum();
  const foundationTopics = dsaTopics.filter(
    (topic) => !["Dynamic Programming", "Greedy", "Trie", "Union Find"].includes(topic)
  );
  const advancedTopics = dsaTopics.filter((topic) =>
    ["Trees", "Heaps", "Graphs", "Dynamic Programming", "Trie", "Union Find", "Greedy"].includes(topic)
  );

  for (let day = 1; day <= 90; day += 1) {
    const month = Math.ceil(day / 30);
    const lesson = expandedCurriculum[Math.min(day - 1, expandedCurriculum.length - 1)];
    const difficultyTrack = buildDifficultyTrack(lesson.dayInLesson, lesson.lessonDays);
    const currentPool =
      month === 1 ? foundationTopics : month === 2 ? dsaTopics : [...advancedTopics, ...foundationTopics];
    const fallbackTopics = rotate(currentPool, day - 1, 2);
    const dsaTopicsForDay =
      day <= expandedCurriculum.length
        ? [lesson.topic]
        : rotate(currentPool, day - 1, month === 3 ? 3 : 2);
    const dayProblems =
      day <= expandedCurriculum.length
        ? pickProblems(problemRows, [lesson.topic], difficultyTrack, fallbackTopics)
        : problemRows
            .filter((problem) => dsaTopicsForDay.includes(problem.topic))
            .slice(0, month === 1 ? 2 : month === 2 ? 3 : 4);

    const revisionCandidates = problemRows
      .filter((problem) => !dayProblems.some((entry) => entry.id === problem.id))
      .filter((problem) => foundationTopics.includes(problem.topic))
      .slice((day - 1) % 4, ((day - 1) % 4) + 2);

    const coreRow = coreRows[(day - 1) % coreRows.length];
    const systemDesignEnabled = day > 20 && day % 2 === 0;
    const designType = month === 3 ? "HLD" : "LLD";
    const designPool = designRows.filter((topic) => topic.type === designType);
    const designRow = systemDesignEnabled
      ? designPool[Math.floor(day / 2) % designPool.length] || designRows[0]
      : null;

    plans.push({
      dayNumber: day,
      learningResource: {
        title:
          day <= expandedCurriculum.length
            ? `${lesson.title} • Day ${lesson.dayInLesson}/${lesson.lessonDays}`
            : `Pattern revision: ${dsaTopicsForDay.join(", ")}`,
        source: day <= expandedCurriculum.length ? lesson.source : "InterviewOS",
        watchUrl: day <= expandedCurriculum.length ? lesson.watchUrl : "https://www.youtube.com/@KunalKushwaha",
        backupUrl: day <= expandedCurriculum.length ? lesson.backupUrl : "https://www.techwithkunal.com/courses/dsa",
        videoHint: day <= expandedCurriculum.length ? lesson.videoHint : "",
        objective:
          day <= expandedCurriculum.length
            ? lesson.objective
            : `Revise the active patterns, re-watch the weakest concept, and solve in increasing difficulty.`,
        practiceOrder:
          day <= expandedCurriculum.length ? difficultyTrack : month === 1 ? ["Easy", "Easy", "Medium"] : ["Easy", "Medium", "Hard"]
      },
      dsaTopics: dsaTopicsForDay,
      dsaProblemIds: dayProblems.map((problem) => problem.id),
      revisionProblemIds: revisionCandidates.map((problem) => problem.id),
      coreSubjectTopicId: coreRow?.id || null,
      systemDesignTopicId: designRow?.id || null,
      mockTask:
        month === 1
          ? "Explain one solved DSA problem aloud in 5 minutes."
          : month === 2
            ? "Simulate a 15-minute mixed round: one DSA walkthrough and one core subject answer."
            : "Run a 45-minute mock: DSA + core concept + system design tradeoff discussion.",
      estimatedTime: month === 1 ? 150 : month === 2 ? 185 : 240
    });
  }

  return plans;
}

export function buildRoadmapPreview() {
  const mockProblems = Array.from({ length: 50 }, (_, index) => ({
    id: index + 1,
    topic: dsaTopics[(index + 1) % dsaTopics.length],
    difficulty: index % 5 === 0 ? "Hard" : index % 2 === 0 ? "Medium" : "Easy"
  }));

  const mockCore = coreSubjects.map((topic, index) => ({ id: index + 1, ...topic }));
  const mockDesign = systemDesignTopics.map((topic, index) => ({ id: index + 1, ...topic }));

  return buildRoadmap(mockProblems, mockCore, mockDesign);
}
