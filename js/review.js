// review.js — 复习关卡逻辑

const Review = {
  getExamConfig(currentLevel) {
    if (currentLevel >= 7) {
      return { leniency: 1.4, showHintAfterMisses: false, showPinyin: false };
    }
    if (currentLevel >= 4) {
      return { leniency: 1.6, showHintAfterMisses: 2, showPinyin: false };
    }
    return { leniency: 1.8, showHintAfterMisses: 3, showPinyin: true };
  },

  getQuestionCount(currentLevel, availableCount) {
    const progressiveCount = Math.min(3 + Math.max(0, currentLevel - 2) * 2, 15);
    return Math.min(progressiveCount, availableCount);
  },

  // 获取需要复习的汉字列表
  getCharsToReview(characters, currentLevel) {
    const today = new Date().toISOString().split('T')[0];
    const candidates = [];

    characters.forEach(c => {
      if (c.level >= currentLevel) return;
      const progress = Storage.getCharProgress(c.char);
      if (progress.status === 'new') return;

      const isOverdue = progress.nextReviewDate && progress.nextReviewDate <= today;
      const priority = (progress.status === 'learning' ? 100 : 0) + (isOverdue ? 50 : 0);

      candidates.push({
        charData: c,
        priority
      });
    });

    candidates.sort((a, b) =>
      b.priority - a.priority || b.charData.level - a.charData.level
    );

    const count = this.getQuestionCount(currentLevel, candidates.length);
    return candidates.slice(0, count).map(c => c.charData);
  },

  // 判断某个 level 是否需要复习
  needsReview(characters, currentLevel) {
    if (currentLevel <= 1) return false;
    return this.getCharsToReview(characters, currentLevel).length > 0;
  }
};
