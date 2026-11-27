import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const logic = require('../logic.js');

test('curriculum contains all 3 modules, 26 lessons, and 3 questions per lesson (78 total)', () => {
  assert.equal(logic.MODULES.length, 3);
  assert.equal(logic.MODULES[0].lessons.length, 9);
  assert.equal(logic.MODULES[1].lessons.length, 9);
  assert.equal(logic.MODULES[2].lessons.length, 8);
  const allLessons = logic.getAllLessonsFlat();
  assert.equal(allLessons.length, 26);
  let totalQuestions = 0;
  for (const lesson of allLessons) {
    assert.ok(Array.isArray(lesson.questions) && lesson.questions.length === 3, `${lesson.id} should have 3 questions`);
    totalQuestions += lesson.questions.length;
  }
  assert.equal(totalQuestions, 78);
});

test('level calculation maps XP thresholds accurately', () => {
  assert.equal(logic.calculateLevel(0).level, 1);
  assert.equal(logic.calculateLevel(0).title, 'Python Beginner');
  assert.equal(logic.calculateLevel(150).level, 2);
  assert.equal(logic.calculateLevel(350).level, 3);
  assert.equal(logic.calculateLevel(650).level, 4);
  assert.equal(logic.calculateLevel(1100).level, 5);
  assert.equal(logic.calculateLevel(1100).title, 'Code Legend');
});

test('lesson completion awards XP, unlocks next lesson, and triggers achievements', () => {
  let state = logic.createFreshState('Tester');
  assert.equal(logic.isLessonUnlocked(state, 'm8_l1'), true);
  assert.equal(logic.isLessonUnlocked(state, 'm8_l2'), false);

  const res = logic.completeLesson(state, 'm8_l1', { mistakes: 0 });
  assert.equal(res.xpEarned, 50);
  assert.equal(res.state.xp, 50);
  assert.ok(res.state.completedLessons.includes('m8_l1'));
  assert.ok(res.newlyUnlocked.includes('first_code'));
  assert.ok(res.newlyUnlocked.includes('perfect_score'));
  assert.equal(logic.isLessonUnlocked(res.state, 'm8_l2'), true);
});

test('hearts deduct to zero and can restore by reviewing completed lessons', () => {
  let state = logic.createFreshState('Tester');
  state = logic.completeLesson(state, 'm8_l1', { mistakes: 1 }).state;
  for (let i = 0; i < 6; i++) {
    state = logic.deductHeart(state);
  }
  assert.equal(state.hearts, 0);
  const reviewRes = logic.completeLesson(state, 'm8_l1', { mistakes: 0 });
  assert.equal(reviewRes.state.hearts, 1);
});

test('Decision Flowchart Simulator evaluates True and False paths', () => {
  const yesRun = logic.evaluateDecisionFlowchart(20, 18);
  assert.equal(yesRun.isEligible, true);
  assert.equal(yesRun.output, 'Eligible');
  assert.equal(yesRun.steps[2].activeBranch, 'yes');

  const noRun = logic.evaluateDecisionFlowchart(15, 18);
  assert.equal(noRun.isEligible, false);
  assert.equal(noRun.output, 'Not Eligible');
  assert.equal(noRun.steps[2].activeBranch, 'no');
});

test('For-Loop Visualizer generates accurate step sequence', () => {
  const sim = logic.generateForLoopSteps(2, 10, 2);
  assert.deepEqual(sim.values, [2, 4, 6, 8]);
  assert.equal(sim.steps[sim.steps.length - 1].output.join(','), '2,4,6,8');
});

test('Traffic Light Simulator implements break, continue, and pass', () => {
  const brk = logic.generateTrafficLightSteps('break', 'Yellow');
  assert.deepEqual(brk.steps[brk.steps.length - 1].output, ['Red']);

  const cont = logic.generateTrafficLightSteps('continue', 'Yellow');
  assert.deepEqual(cont.steps[cont.steps.length - 1].output, ['Red', 'Green']);

  const pss = logic.generateTrafficLightSteps('pass', 'Yellow');
  assert.deepEqual(pss.steps[pss.steps.length - 1].output, ['Red', 'Yellow', 'Green']);
});

test('Python mini-playground interpreter executes conditionals and loops safely', () => {
  const res = logic.runPythonSnippet(
    'for i in range(1, 6):\n    if i == 3:\n        continue\n    if i == 5:\n        break\n    print(i)'
  );
  assert.equal(res.ok, true);
  assert.deepEqual(res.output, ['1', '2', '4']);
});

test('sound toggle helpers read localStorage soundEnabled and update SVG paths for header and settings', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => store.set(k, String(v))
  };

  assert.equal(logic.isSoundEnabled(mockStorage), true);
  assert.equal(logic.getSoundIconPath(true), logic.SOUND_WAVES_PATH);
  assert.equal(logic.getSoundIconPath(false), logic.SOUND_MUTE_PATH);
  assert.ok(logic.getSoundIconSvg(true).includes(logic.SOUND_WAVES_PATH));
  assert.ok(logic.getSoundIconSvg(false).includes(logic.SOUND_MUTE_PATH));

  const makeMockEl = () => {
    const attrs = new Map<string, string>();
    const classes = new Set<string>();
    const statePathAttrs = new Map<string, string>();
    const svgAttrs = new Map<string, string>();
    let html = '';
    const statePathEl = {
      setAttribute: (k: string, v: string) => statePathAttrs.set(k, v),
      getAttribute: (k: string) => statePathAttrs.get(k) || null
    };
    const svgEl = {
      setAttribute: (k: string, v: string) => svgAttrs.set(k, v),
      getAttribute: (k: string) => svgAttrs.get(k) || null,
      querySelector: (sel: string) => (sel === 'path.sound-state-path' && html ? statePathEl : null)
    };
    return {
      textContent: '',
      get innerHTML() {
        return html;
      },
      set innerHTML(val: string) {
        html = val;
        const m = val.match(/class="sound-state-path" d="([^"]+)"/);
        if (m) statePathAttrs.set('d', m[1]);
        const s = val.match(/data-sound-state="([^"]+)"/);
        if (s) svgAttrs.set('data-sound-state', s[1]);
      },
      querySelector: (sel: string) => (sel === 'svg.sound-icon-svg' && html ? svgEl : null),
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      getAttribute: (k: string) => attrs.get(k) || null,
      classList: {
        toggle: (cls: string, force: boolean) => {
          if (force) classes.add(cls);
          else classes.delete(cls);
        },
        contains: (cls: string) => classes.has(cls)
      },
      _statePathEl: statePathEl,
      _svgEl: svgEl
    };
  };

  const els: Record<string, ReturnType<typeof makeMockEl>> = {
    'sound-toggle-header': makeMockEl(),
    'sound-icon-span': makeMockEl(),
    'setting-sound-icon': makeMockEl(),
    'setting-sound-status': makeMockEl(),
    'setting-sound-toggle': makeMockEl()
  };
  const mockDoc = { getElementById: (id: string) => els[id] || null };

  // Initial unmuted state injects speaker + waves SVG
  assert.equal(logic.updateSoundToggleUI(mockDoc, mockStorage), true);
  assert.equal(els['sound-icon-span']._statePathEl.getAttribute('d'), logic.SOUND_WAVES_PATH);
  assert.equal(els['setting-sound-icon']._statePathEl.getAttribute('d'), logic.SOUND_WAVES_PATH);
  assert.equal(els['setting-sound-status'].textContent, 'Unmuted');

  // Muting updates localStorage 'soundEnabled' and switches SVG paths to mute X
  logic.setSoundEnabled(false, mockStorage);
  assert.equal(mockStorage.getItem('soundEnabled'), 'false');
  assert.equal(logic.updateSoundToggleUI(mockDoc, mockStorage), false);
  assert.equal(els['sound-icon-span']._statePathEl.getAttribute('d'), logic.SOUND_MUTE_PATH);
  assert.equal(els['setting-sound-icon']._statePathEl.getAttribute('d'), logic.SOUND_MUTE_PATH);
  assert.equal(els['sound-toggle-header'].getAttribute('aria-pressed'), 'false');
  assert.equal(els['setting-sound-status'].textContent, 'Muted');
});

test('saveProgress syncs current lesson index and XP total to localStorage for resume', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => store.set(k, String(v))
  };

  // Save lesson index 7 and XP 475 directly
  const saved = logic.saveProgress(7, 475, mockStorage);
  assert.equal(saved.currentLessonIndex, 7);
  assert.equal(saved.currentLessonId, 'm8_l8');
  assert.equal(saved.xp, 475);

  const rawProgress = JSON.parse(mockStorage.getItem(logic.PROGRESS_STORAGE_KEY)!);
  assert.equal(rawProgress.currentLessonIndex, 7);
  assert.equal(rawProgress.xp, 475);

  // Resume via loadProgress & loadState
  const loadedProgress = logic.loadProgress(mockStorage);
  assert.equal(loadedProgress.currentLessonIndex, 7);
  assert.equal(loadedProgress.currentLessonId, 'm8_l8');
  assert.equal(loadedProgress.xp, 475);

  const resumedState = logic.loadState(mockStorage);
  assert.equal(resumedState.currentLessonIndex, 7);
  assert.equal(resumedState.xp, 475);
  assert.equal(logic.getResumeLesson(resumedState).id, 'm8_l8');

  // Save state object with mid-lesson questionIndex and verify clamping + sync
  const midLessonSaved = logic.saveProgress(
    {
      ...resumedState,
      currentLessonIndex: 9,
      currentLessonId: 'm9_l1',
      currentQuestionIndex: 1,
      xp: 530
    },
    undefined,
    mockStorage
  );
  assert.equal(midLessonSaved.currentLessonIndex, 9);
  assert.equal(midLessonSaved.currentLessonId, 'm9_l1');
  assert.equal(midLessonSaved.questionIndex, 1);
  assert.equal(midLessonSaved.xp, 530);

  const resumedMid = logic.loadState(mockStorage);
  assert.equal(resumedMid.currentLessonIndex, 9);
  assert.equal(resumedMid.currentQuestionIndex, 1);
  assert.equal(resumedMid.xp, 530);
});

test('Elif Grade Router evaluates score ladder branches accurately', () => {
  const resA = logic.evaluateElifChain(95);
  assert.equal(resA.matchedBranch, 'if_a');
  assert.equal(resA.output, 'Grade A 🌟');
  assert.equal(resA.steps[resA.steps.length - 1].matchedRung, 'if_a');

  const resB = logic.evaluateElifChain(82);
  assert.equal(resB.matchedBranch, 'elif_b');
  assert.equal(resB.output, 'Grade B 👍');
  assert.equal(resB.steps[resB.steps.length - 1].matchedRung, 'elif_b');

  const resC = logic.evaluateElifChain(60);
  assert.equal(resC.matchedBranch, 'elif_c');
  assert.equal(resC.output, 'Grade C 💪');
  assert.equal(resC.steps[resC.steps.length - 1].matchedRung, 'elif_c');

  const resElse = logic.evaluateElifChain(35);
  assert.equal(resElse.matchedBranch, 'else_p');
  assert.equal(resElse.output, 'Keep Practicing 🐍');
  assert.equal(resElse.steps[resElse.steps.length - 1].matchedRung, 'else_p');
});

test('Nested Loop Matrix Lab generates exact 2D coordinates and step sequence', () => {
  const sim = logic.generateNestedLoopSteps(2, 3);
  assert.equal(sim.rows, 2);
  assert.equal(sim.cols, 3);
  assert.equal(sim.totalCells, 6);
  assert.equal(sim.steps.length, 8);
  const lastStep = sim.steps[sim.steps.length - 1];
  assert.deepEqual(lastStep.output, ['(0, 0)', '(0, 1)', '(0, 2)', '(1, 0)', '(1, 1)', '(1, 2)']);
  assert.equal(sim.steps[3].row, 0);
  assert.equal(sim.steps[3].col, 2);
  assert.equal(sim.steps[4].row, 1);
  assert.equal(sim.steps[4].col, 0);
});

test('applyOnboardingProfile saves custom name, avatar profile, experience level, and daily goal', () => {
  const base = logic.createDefaultState();
  const updated = logic.applyOnboardingProfile(base, {
    userName: 'Maya',
    avatar: 'fox',
    experienceLevel: 'basics',
    dailyGoalTarget: 5,
    startFresh: true
  });
  assert.equal(updated.userName, 'Maya');
  assert.equal(updated.avatar, 'fox');
  assert.equal(updated.experienceLevel, 'basics');
  assert.equal(updated.dailyGoalTarget, 5);
  assert.equal(updated.onboarded, true);
  assert.equal(updated.xp, 0);

  const blankFallback = logic.applyOnboardingProfile(base, {
    userName: '   ',
    avatar: 'unknown_avatar',
    experienceLevel: 'invalid_exp',
    dailyGoalTarget: 99,
    startFresh: false
  });
  assert.equal(blankFallback.userName, 'Learner');
  assert.equal(blankFallback.avatar, 'hoodie');
  assert.equal(blankFallback.experienceLevel, 'beginner');
  assert.equal(blankFallback.dailyGoalTarget, 3);
  assert.equal(blankFallback.xp, base.xp);
});

test('Study Library provides all 26 unlocked topics with study notes and sample outputs without quizzes', () => {
  const topics = logic.getLibraryTopics();
  assert.equal(topics.length, 26);

  for (const topic of topics) {
    assert.ok(topic.id);
    assert.ok(topic.title);
    assert.ok(topic.summary.length > 10);
    assert.ok(topic.explanation.length > 10);
    assert.ok(Array.isArray(topic.keyPoints) && topic.keyPoints.length >= 2, `${topic.id} should have keyPoints`);
    assert.ok(topic.tip.length > 5);
    assert.ok(topic.readTime);
    assert.ok(typeof topic.sampleOutput === 'string');
    assert.equal('questions' in topic, false);
  }
});

test('filterLibraryTopics filters by module, search query, and read status', () => {
  const mod10 = logic.filterLibraryTopics({ moduleId: 'mod10' });
  assert.equal(mod10.length, 8);
  assert.ok(mod10.every((t: { moduleId: string }) => t.moduleId === 'mod10'));

  const elifMatches = logic.filterLibraryTopics({ moduleId: 'all', query: 'elif' });
  assert.ok(elifMatches.length >= 1);
  assert.ok(elifMatches.some((t: { id: string }) => t.id === 'm8_l4'));

  let state = logic.createFreshState('Reader');
  state = logic.toggleTopicRead(state, 'm8_l1');
  state = logic.toggleTopicRead(state, 'm9_l2');
  assert.deepEqual(state.readTopics, ['m8_l1', 'm9_l2']);
  assert.equal(state.xp, 0);
  assert.equal(state.hearts, 5);

  const readOnly = logic.filterLibraryTopics({
    moduleId: 'read',
    readSet: new Set(state.readTopics)
  });
  assert.equal(readOnly.length, 2);

  state = logic.toggleTopicRead(state, 'm8_l1');
  assert.deepEqual(state.readTopics, ['m9_l2']);
});

test('Flashcards generator builds spaced-repetition cards from current library topics and updates SM-2 schedule', () => {
  const loopTopics = logic.filterLibraryTopics({ moduleId: 'mod09' });
  let state = logic.createFreshState('FlashTester');
  const now = 1_700_000_000_000;

  const initialCards = logic.generateFlashcardsFromTopics(loopTopics, state.flashcardProgress, now);
  assert.equal(initialCards.length, 9);
  assert.ok(initialCards.every((c: { isNew: boolean; isDue: boolean; frontPrompt: string }) => c.isNew && c.isDue && c.frontPrompt.length > 10));

  // First Good review schedules 1 day ahead, second Good review schedules 6 days ahead (Mastered)
  const r1 = logic.reviewFlashcard(state, 'm9_l1', 'good', now);
  state = r1.state;
  assert.equal(r1.schedule.repetitions, 1);
  assert.equal(r1.schedule.intervalDays, 1);
  assert.equal(r1.schedule.previewLabel, '1 day');

  const afterFirstCards = logic.generateFlashcardsFromTopics(loopTopics, state.flashcardProgress, now);
  const dueOnlyQueue = logic.getFlashcardSessionQueue(afterFirstCards, false);
  assert.equal(dueOnlyQueue.length, 8);
  assert.equal(dueOnlyQueue.some((c: { topicId: string }) => c.topicId === 'm9_l1'), false);

  const allQueue = logic.getFlashcardSessionQueue(afterFirstCards, true);
  assert.equal(allQueue.length, 9);

  const r2 = logic.reviewFlashcard(state, 'm9_l1', 'good', now + 86_400_000);
  state = r2.state;
  assert.equal(r2.schedule.repetitions, 2);
  assert.equal(r2.schedule.intervalDays, 6);

  const masteredCards = logic.generateFlashcardsFromTopics(loopTopics, state.flashcardProgress, now + 86_400_000);
  const m9l1Card = masteredCards.find((c: { topicId: string }) => c.topicId === 'm9_l1');
  assert.equal(m9l1Card.masteryStatus, 'Mastered');
  assert.equal(m9l1Card.isDue, false);

  // 'Again' resets repetitions and keeps card immediately due
  const rAgain = logic.reviewFlashcard(state, 'm9_l1', 'again', now + 86_400_000);
  state = rAgain.state;
  assert.equal(rAgain.schedule.repetitions, 0);
  assert.equal(rAgain.schedule.intervalDays, 0);

  const resetDeckState = logic.resetFlashcardSchedule(state, ['m9_l1']);
  assert.equal(resetDeckState.flashcardProgress['m9_l1'], undefined);
});

test('classifyMastery supports custom configurable thresholds and unassessed state', () => {
  assert.equal(logic.classifyMastery(null).tier, 'unassessed');
  assert.equal(logic.classifyMastery(90).label, 'Mastered');
  assert.equal(logic.classifyMastery(72).label, 'Learning');
  assert.equal(logic.classifyMastery(48).label, 'Needs Practice');
  assert.equal(logic.classifyMastery(25).label, 'Weak Area');

  const customCfg = { thresholds: { masteredMin: 95, learningMin: 75, needsPracticeMin: 50 } };
  assert.equal(logic.classifyMastery(90, customCfg).label, 'Learning');
  assert.equal(logic.classifyMastery(96, customCfg).label, 'Mastered');
  assert.equal(logic.classifyMastery(45, customCfg).label, 'Weak Area');
});

test('analyzeConceptMastery prioritizes recent performance so students recover from earlier mistakes', () => {
  const baseTime = 1_700_000_000_000;
  const earlyMistakes = [
    { conceptId: 'logical_ops', isCorrect: false, attemptsUsed: 2, timeSpentMs: 28000, hintsUsed: 1, difficulty: 'Easy', misconception: 'and_vs_or', timestamp: baseTime },
    { conceptId: 'logical_ops', isCorrect: false, attemptsUsed: 2, timeSpentMs: 26000, hintsUsed: 1, difficulty: 'Easy', misconception: 'and_vs_or', timestamp: baseTime + 1000 }
  ];
  const weakAnalysis = logic.analyzeConceptMastery('logical_ops', earlyMistakes);
  assert.ok(weakAnalysis.masteryScore < 40);
  assert.equal(weakAnalysis.classification.tier, 'weak');
  assert.equal(weakAnalysis.topMisconception, 'and_vs_or');

  const recoveredEvents = [
    ...earlyMistakes,
    { conceptId: 'logical_ops', isCorrect: true, attemptsUsed: 1, timeSpentMs: 7000, hintsUsed: 0, difficulty: 'Intermediate', timestamp: baseTime + 2000 },
    { conceptId: 'logical_ops', isCorrect: true, attemptsUsed: 1, timeSpentMs: 6500, hintsUsed: 0, difficulty: 'Intermediate', timestamp: baseTime + 3000 },
    { conceptId: 'logical_ops', isCorrect: true, attemptsUsed: 1, timeSpentMs: 6000, hintsUsed: 0, difficulty: 'Intermediate', timestamp: baseTime + 4000 },
    { conceptId: 'logical_ops', isCorrect: true, attemptsUsed: 1, timeSpentMs: 5500, hintsUsed: 0, difficulty: 'Advanced', timestamp: baseTime + 5000 }
  ];
  const recovered = logic.analyzeConceptMastery('logical_ops', recoveredEvents);
  assert.ok(recovered.masteryScore >= 85, `Expected recovered mastery >= 85, got ${recovered.masteryScore}`);
  assert.equal(recovered.classification.tier, 'mastered');
  assert.ok(recovered.recentTrend > 0);
});

test('personalized learning path prioritizes weak areas and enforces prerequisites', () => {
  let state = logic.createFreshState('AdaptiveTester');
  const now = 1_700_000_000_000;

  // Fresh user has no fake analytics
  const emptyProfile = logic.analyzeStudentProfile(state, logic.MASTERY_CONFIG, now);
  assert.equal(emptyProfile.hasEnoughData, false);
  assert.equal(emptyProfile.overallMastery, null);

  // Simulate strong mastery on booleans, weak mastery on logical_ops and if_else
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, timeSpentMs: 5000, difficulty: 'Beginner' }, logic.MASTERY_CONFIG, now).state;
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, timeSpentMs: 5000, difficulty: 'Easy' }, logic.MASTERY_CONFIG, now + 1000).state;
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, timeSpentMs: 5000, difficulty: 'Intermediate' }, logic.MASTERY_CONFIG, now + 2000).state;

  state = logic.recordLearningAttempt(state, { conceptId: 'logical_ops', isCorrect: false, attemptsUsed: 2, hintsUsed: 1, timeSpentMs: 30000, misconception: 'and_vs_or', difficulty: 'Easy' }, logic.MASTERY_CONFIG, now + 3000).state;
  state = logic.recordLearningAttempt(state, { conceptId: 'logical_ops', isCorrect: false, attemptsUsed: 2, hintsUsed: 1, timeSpentMs: 30000, misconception: 'and_vs_or', difficulty: 'Easy' }, logic.MASTERY_CONFIG, now + 4000).state;

  const profile = logic.analyzeStudentProfile(state, logic.MASTERY_CONFIG, now + 5000);
  assert.equal(profile.hasEnoughData, true);
  assert.ok(profile.weakAreas.some((w: { conceptId: string }) => w.conceptId === 'logical_ops'));
  assert.equal(profile.topMisconceptions[0].id, 'and_vs_or');

  const path = logic.generatePersonalizedPath(state, logic.MASTERY_CONFIG, now + 5000);
  assert.equal(path[0].conceptId, 'logical_ops');
  assert.equal(path[0].status, 'weak_area');
  const nestedIfItem = path.find((p: { conceptId: string }) => p.conceptId === 'nested_if');
  assert.equal(nestedIfItem.status, 'locked');
});

test('adaptive difficulty scales up on fast accuracy and steps down on repeated mistakes', () => {
  const fastCorrect = [
    { isCorrect: true, timeSpentMs: 6000 },
    { isCorrect: true, timeSpentMs: 7000 },
    { isCorrect: true, timeSpentMs: 6500 }
  ];
  assert.equal(logic.adjustAdaptiveDifficulty('Beginner', fastCorrect), 'Easy');
  assert.equal(logic.adjustAdaptiveDifficulty('Easy', fastCorrect), 'Intermediate');

  const repeatedWrong = [
    { isCorrect: true, timeSpentMs: 6000 },
    { isCorrect: false, timeSpentMs: 25000 },
    { isCorrect: false, timeSpentMs: 25000 }
  ];
  assert.equal(logic.adjustAdaptiveDifficulty('Intermediate', repeatedWrong), 'Easy');
});

test('smart practice generator avoids repeats and evaluates all 8 question formats', () => {
  let state = logic.createFreshState('SmartTester');
  const allFormats = ['mcq', 'predict_output', 'fill_blank', 'find_error', 'debug_code', 'write_code', 'drag_drop', 'real_world'];
  for (const fmt of allFormats) {
    const q = logic.SMART_QUESTION_BANK.find((item: { format: string }) => item.format === fmt);
    assert.ok(q, `Expected at least one smart question of format ${fmt}`);
  }

  // Test evaluator across formats
  const qFill = logic.SMART_QUESTION_BANK.find((q: { format: string }) => q.format === 'fill_blank');
  assert.equal(logic.evaluateSmartQuestionAnswer(qFill, { text: qFill.expectedAnswer }).isCorrect, true);
  assert.equal(logic.evaluateSmartQuestionAnswer(qFill, { text: 'wrong_kw' }).isCorrect, false);

  const qErr = logic.SMART_QUESTION_BANK.find((q: { format: string }) => q.format === 'find_error');
  assert.equal(logic.evaluateSmartQuestionAnswer(qErr, { lineIndex: qErr.errorLineIndex }).isCorrect, true);
  assert.equal(logic.evaluateSmartQuestionAnswer(qErr, { lineIndex: qErr.errorLineIndex === 0 ? 1 : 0 }).isCorrect, false);

  const qDrag = logic.SMART_QUESTION_BANK.find((q: { format: string }) => q.format === 'drag_drop');
  assert.equal(logic.evaluateSmartQuestionAnswer(qDrag, { orderedBlocks: qDrag.blocks }).isCorrect, true);
  assert.equal(logic.evaluateSmartQuestionAnswer(qDrag, { orderedBlocks: [...qDrag.blocks].reverse() }).isCorrect, false);

  const qWrite = logic.SMART_QUESTION_BANK.find((q: { id: string }) => q.id === 'sq_loop_2');
  assert.equal(
    logic.evaluateSmartQuestionAnswer(qWrite, { code: 'for i in range(3, 0, -1):\n    print(i)' }).isCorrect,
    true
  );

  // Ensure generateSmartPracticeSet avoids seen IDs
  const set1 = logic.generateSmartPracticeSet(state, { conceptId: 'logical_ops', count: 2 });
  assert.equal(set1.length, 2);
  for (const item of set1) {
    state = logic.recordLearningAttempt(state, { conceptId: item.conceptId, itemId: item.id, isCorrect: true }).state;
  }
  const set2 = logic.generateSmartPracticeSet(state, { conceptId: 'logical_ops', count: 2 });
  assert.equal(set2.some((q: { id: string }) => q.id === set1[0].id), false);
});

test('concept revision schedule adapts intervals and resetAdaptiveAnalytics clears telemetry safely', () => {
  let state = logic.createFreshState('RevTester');
  const now = 1_700_000_000_000;
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, difficulty: 'Expert', timeSpentMs: 4000 }, logic.MASTERY_CONFIG, now).state;
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, difficulty: 'Expert', timeSpentMs: 4000 }, logic.MASTERY_CONFIG, now + 1000).state;
  state = logic.recordLearningAttempt(state, { conceptId: 'booleans', isCorrect: true, difficulty: 'Expert', timeSpentMs: 4000 }, logic.MASTERY_CONFIG, now + 2000).state;

  const profile = logic.analyzeStudentProfile(state, logic.MASTERY_CONFIG, now + 3000);
  const boolConcept = profile.concepts.find((c: { conceptId: string }) => c.conceptId === 'booleans');
  assert.ok(boolConcept.revision.intervalDays >= 7);

  const bundle = logic.getAdaptiveLessonBundle('logical_ops', { theme: 'Sports', approach: 'analogy' });
  assert.equal(bundle.theme, 'Sports');
  assert.ok(bundle.exampleCode.length > 10);

  const coachCtx = logic.buildStudentCoachContext(state, 'booleans');
  assert.equal(coachCtx.userName, 'RevTester');
  assert.equal(coachCtx.selectedConcept.title, 'Boolean Conditions');

  const cleared = logic.resetAdaptiveAnalytics(state);
  assert.equal(cleared.telemetry.length, 0);
  assert.equal(cleared.diagnosticCompleted, false);
});

test('first-time default and fresh states start from 0 XP, 0 completed lessons, and 0 streak until first activity', () => {
  const def = logic.createDefaultState();
  assert.equal(def.onboarded, false);
  assert.equal(def.xp, 0);
  assert.equal(def.streak, 0);
  assert.equal(def.completedLessons.length, 0);
  assert.equal(def.currentLessonIndex, 0);

  const visited = logic.updateStreakOnVisit(def);
  assert.equal(visited.streak, 0);

  const onboarded = logic.applyOnboardingProfile(def, {
    userName: 'Aarav',
    avatar: 'rocket',
    experienceLevel: 'beginner',
    dailyGoalTarget: 3,
    startFresh: true
  });
  assert.equal(onboarded.onboarded, true);
  assert.equal(onboarded.xp, 0);
  assert.equal(onboarded.streak, 0);
  assert.equal(onboarded.completedLessons.length, 0);

  const afterLesson = logic.completeLesson(onboarded, 'm8_l1', { mistakes: 0 });
  assert.equal(afterLesson.state.streak, 1);
  assert.equal(afterLesson.state.xp, 50);
});

test('daily challenge pool selects 4 output-prediction challenges and evaluates typed output flexibly', () => {
  const poolA = logic.getDailyChallengePool('2026-11-27', 4);
  const poolB = logic.getDailyChallengePool('2026-11-27', 4);
  assert.equal(poolA.length, 4);
  assert.deepEqual(
    poolA.map((c: { id: string }) => c.id),
    poolB.map((c: { id: string }) => c.id)
  );
  assert.equal(new Set(poolA.map((c: { id: string }) => c.id)).size, 4);
  assert.equal(poolA.some((c: { id: string }) => c.id === 'ch3' || c.id === 'ch10'), false);

  const ch1 = logic.CHALLENGES.find((c: { id: string }) => c.id === 'ch1');
  const ch2 = logic.CHALLENGES.find((c: { id: string }) => c.id === 'ch2');
  assert.equal(logic.evaluateChallengeTextAnswer(ch1, 'High').isCorrect, true);
  assert.equal(logic.evaluateChallengeTextAnswer(ch1, '"high"').isCorrect, true);
  assert.equal(logic.evaluateChallengeTextAnswer(ch1, 'Low').isCorrect, false);
  assert.equal(logic.evaluateChallengeTextAnswer(ch1, '   ').isEmpty, true);

  assert.equal(logic.evaluateChallengeTextAnswer(ch2, '0, 1, 2').isCorrect, true);
  assert.equal(logic.evaluateChallengeTextAnswer(ch2, '0 1 2').isCorrect, true);
  assert.equal(logic.evaluateChallengeTextAnswer(ch2, '0\n1\n2').isCorrect, true);
  assert.equal(logic.evaluateChallengeTextAnswer(ch2, '1 2 3').isCorrect, false);
});
