/**
 * Game logic for multiplication game
 * Handles question generation, adaptive difficulty, and level management
 */

const GameLogic = {
  /**
   * Level configuration
   * Each level has time limit and number of questions
   */
  levels: [
    { level: 1, timeLimitSeconds: 10, questionsPerLevel: 10 },
    { level: 2, timeLimitSeconds: 9, questionsPerLevel: 10 },
    { level: 3, timeLimitSeconds: 8, questionsPerLevel: 10 },
    { level: 4, timeLimitSeconds: 7, questionsPerLevel: 10 },
    { level: 5, timeLimitSeconds: 6, questionsPerLevel: 10 },
    { level: 6, timeLimitSeconds: 5, questionsPerLevel: 10 },
    { level: 7, timeLimitSeconds: 4, questionsPerLevel: 10 },
    { level: 8, timeLimitSeconds: 3.5, questionsPerLevel: 10 },
    { level: 9, timeLimitSeconds: 3, questionsPerLevel: 10 },
    { level: 10, timeLimitSeconds: 3, questionsPerLevel: 10 }
  ],

  /**
   * Success criteria: percentage of correct answers needed to pass
   */
  successThreshold: 1.0, // 100%

  /**
   * Generate all possible multiplications from 1×1 to 10×10
   */
  getAllMultiplications() {
    const multiplications = [];
    for (let a = 1; a <= 10; a++) {
      for (let b = 1; b <= 10; b++) {
        multiplications.push({ a, b });
      }
    }
    return multiplications;
  },

  /**
   * Get multiplication key string
   */
  getMultiplicationKey(a, b) {
    return `${a}x${b}`;
  },

  /**
   * Calculate weight for a multiplication based on wrong answers and level
   */
  calculateWeight(multiplicationKey, stats, level) {
    const stat = stats[multiplicationKey] || { correct: 0, wrong: 0 };
    const wrongAnswers = stat.wrong || 0;
    
    // Difficulty factor increases with level (1.0 to 2.0)
    const difficultyFactor = 1.0 + (level - 1) * 0.1;
    
    // Base weight is 1, increases with wrong answers
    const weight = 1 + wrongAnswers * difficultyFactor;
    
    return weight;
  },

  /**
   * Generate weighted pool of multiplications for selection
   */
  generateWeightedPool(profileName, level) {
    const allMultiplications = this.getAllMultiplications();
    const stats = Profiles.getStats(profileName);
    const weightedPool = [];

    allMultiplications.forEach(({ a, b }) => {
      const key = this.getMultiplicationKey(a, b);
      const weight = this.calculateWeight(key, stats, level);
      
      // Add multiplication to pool multiple times based on weight
      // Round weight to ensure we have integer entries
      const entries = Math.max(1, Math.round(weight * 10));
      for (let i = 0; i < entries; i++) {
        weightedPool.push({ a, b, key });
      }
    });

    return weightedPool;
  },

  /**
   * Select a random multiplication from weighted pool
   */
  selectRandomQuestion(profileName, level) {
    const pool = this.generateWeightedPool(profileName, level);
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
  },

  /**
   * Get level configuration
   */
  getLevelConfig(level) {
    return this.levels.find(l => l.level === level) || this.levels[0];
  },

  /**
   * Check if answer is correct
   */
  checkAnswer(a, b, userAnswer) {
    return userAnswer === a * b;
  },

  /**
   * Generate questions for a level
   */
  generateQuestions(profileName, level) {
    const config = this.getLevelConfig(level);
    const questions = [];

    for (let i = 0; i < config.questionsPerLevel; i++) {
      const question = this.selectRandomQuestion(profileName, level);
      questions.push({
        ...question,
        questionNumber: i + 1,
        totalQuestions: config.questionsPerLevel
      });
    }

    return questions;
  },

  /**
   * Calculate level completion status
   */
  calculateLevelResult(correctCount, totalQuestions) {
    const percentage = correctCount / totalQuestions;
    const passed = percentage >= this.successThreshold;
    
    return {
      passed,
      percentage: Math.round(percentage * 100),
      correctCount,
      totalQuestions
    };
  },

  /**
   * Get next level (if passed)
   */
  getNextLevel(currentLevel) {
    if (currentLevel < this.levels.length) {
      return currentLevel + 1;
    }
    return currentLevel; // Already at max level
  },

  /**
   * Format time remaining for display
   */
  formatTime(seconds) {
    return Math.ceil(seconds).toString();
  }
};

