import { WORKS, WORK_MAP } from "./catalog.js";

export const ACHIEVEMENT_CATEGORIES = Object.freeze([
  "Worlds",
  "Series & Arcs",
  "Cosmere Milestones",
  "Extras",
]);

// Membership is intentionally explicit: catalog growth never changes an existing rule.
const SCADRIAL_WORKS = [
  "final-empire", "well-of-ascension", "hero-of-ages", "secret-history",
  "eleventh-metal", "scadrial-essay", "alloy-of-law", "allomancer-jak",
  "shadows-of-self", "bands-of-mourning", "lost-metal",
];
const ROSHAR_WORKS = [
  "way-of-kings", "words-of-radiance", "rosharan-essay", "elsecaller-lopen",
  "edgedancer", "oathbringer", "dawnshard", "rhythm-of-war", "wind-and-truth",
];
const SEL_WORKS = ["elantris", "hope-of-elantris", "selish-essay", "emperors-soul"];
const TALDAIN_WORKS = ["taldain-essay", "white-sand"];
const THRENODY_WORKS = ["threnodite-essay", "shadows-for-silence"];
const FIRST_OF_THE_SUN_WORKS = ["drominad-essay", "isles-of-emberdark"];
const MISTBORN_ERA_ONE = ["final-empire", "well-of-ascension", "hero-of-ages"];
const MISTBORN_ERA_TWO = ["alloy-of-law", "shadows-of-self", "bands-of-mourning", "lost-metal"];
const STORMLIGHT_MAIN = [
  "way-of-kings", "words-of-radiance", "oathbringer", "rhythm-of-war", "wind-and-truth",
];
const STORMLIGHT_NOVELLAS = ["edgedancer", "dawnshard"];
const ARCANUM_UNBOUNDED = [
  "secret-history", "eleventh-metal", "scadrial-essay", "taldain-essay",
  "hope-of-elantris", "selish-essay", "emperors-soul", "threnodite-essay",
  "shadows-for-silence", "rosharan-essay", "edgedancer", "allomancer-jak", "drominad-essay",
];
const SECRET_PROJECTS = ["tress", "yumi", "sunlit-man", "fires-of-december", "isles-of-emberdark"];
const EXTRA_WORKS = [
  "eleventh-metal", "scadrial-essay", "taldain-essay", "hope-of-elantris",
  "selish-essay", "threnodite-essay", "rosharan-essay", "elsecaller-lopen",
  "allomancer-jak", "drominad-essay",
];
const ELIGIBLE_COSMERE_WORKS = [
  "warbreaker", "way-of-kings", "words-of-radiance", "final-empire", "well-of-ascension",
  "hero-of-ages", "secret-history",
  "white-sand", "elantris", "emperors-soul",
  "shadows-for-silence",
  "edgedancer", "oathbringer", "dawnshard", "rhythm-of-war", "wind-and-truth",
  "alloy-of-law", "shadows-of-self", "bands-of-mourning", "lost-metal",
  "tress", "yumi", "fires-of-december", "sunlit-man", "isles-of-emberdark",
];

const workAchievement = (id, category, title, description, workIds) => ({
  id, category, title, description, rule: { type: "works", workIds },
});
const countAchievement = (id, title, description, threshold) => ({
  id, category: "Cosmere Milestones", title, description,
  rule: { type: "count", threshold, eligibleWorkIds: ELIGIBLE_COSMERE_WORKS },
});

export const ACHIEVEMENTS = Object.freeze([
  workAchievement("world-scadrial", "Worlds", "Scadrian Reader", "Complete the currently cataloged works associated with Scadrial.", SCADRIAL_WORKS),
  workAchievement("world-roshar", "Worlds", "Rosharan Reader", "Complete the currently cataloged works associated with Roshar.", ROSHAR_WORKS),
  workAchievement("world-sel", "Worlds", "Selish Reader", "Complete the currently cataloged works associated with Sel.", SEL_WORKS),
  workAchievement("world-taldain", "Worlds", "Taldain Reader", "Complete the currently cataloged works associated with Taldain.", TALDAIN_WORKS),
  workAchievement("world-threnody", "Worlds", "Threnodite Reader", "Complete the currently cataloged works associated with Threnody.", THRENODY_WORKS),
  workAchievement("world-first-of-the-sun", "Worlds", "First of the Sun Reader", "Complete the currently cataloged works associated with First of the Sun.", FIRST_OF_THE_SUN_WORKS),

  workAchievement("series-mistborn-era-one", "Series & Arcs", "Mistborn Era One", "Complete the original Mistborn trilogy.", MISTBORN_ERA_ONE),
  workAchievement("series-mistborn-era-two", "Series & Arcs", "Mistborn Era Two", "Complete the four currently cataloged main novels in Mistborn Era Two.", MISTBORN_ERA_TWO),
  workAchievement("series-stormlight-main", "Series & Arcs", "The Stormlight Archive", "Complete the five currently cataloged main novels in The Stormlight Archive.", STORMLIGHT_MAIN),
  workAchievement("series-stormlight-novellas", "Series & Arcs", "Stormlight Novellas", "Complete both currently cataloged Stormlight novellas.", STORMLIGHT_NOVELLAS),
  workAchievement("collection-arcanum-unbounded", "Series & Arcs", "Arcanum Unbounded", "Complete every individually tracked work included in Arcanum Unbounded.", ARCANUM_UNBOUNDED),
  workAchievement("series-secret-projects", "Series & Arcs", "Secret Projects", "Complete all five currently cataloged Secret Project works.", SECRET_PROJECTS),
  workAchievement("extras-complete", "Extras", "Extra Collector", "Complete all currently cataloged Extras and System Essays.", EXTRA_WORKS),

  countAchievement("cosmere-first-step", "First Step", "Complete any one eligible Cosmere work.", 1),
  countAchievement("cosmere-five-works", "Cosmere Explorer", "Complete five eligible Cosmere works.", 5),
  countAchievement("cosmere-fifteen-works", "Cosmere Wayfarer", "Complete fifteen eligible Cosmere works.", 15),
  countAchievement("cosmere-complete-catalog", "The Complete Map", "Complete every work in the current eligible Cosmere catalog.", ELIGIBLE_COSMERE_WORKS.length),
]);

for (const achievement of ACHIEVEMENTS) {
  if (achievement.rule.type === "works") Object.freeze(achievement.rule.workIds);
  else Object.freeze(achievement.rule.eligibleWorkIds);
  Object.freeze(achievement.rule);
  Object.freeze(achievement);
}
Object.freeze(ELIGIBLE_COSMERE_WORKS);

export function validateAchievementDefinitions(definitions = ACHIEVEMENTS, works = WORKS) {
  const errors = [];
  const workIds = new Set(works.map((work) => work.id));
  const seenIds = new Set();
  if (!Array.isArray(definitions)) return ["Definitions must be an array."];

  definitions.forEach((achievement, index) => {
    const prefix = `Achievement at index ${index}`;
    if (!achievement || typeof achievement !== "object" || Array.isArray(achievement)) {
      errors.push(`${prefix} must be an object.`);
      return;
    }
    if (typeof achievement.id !== "string" || !achievement.id.trim()) {
      errors.push(`${prefix} must have a stable ID.`);
    } else if (seenIds.has(achievement.id)) {
      errors.push(`Duplicate achievement ID: ${achievement.id}.`);
    } else {
      seenIds.add(achievement.id);
    }
    if (!ACHIEVEMENT_CATEGORIES.includes(achievement.category)) {
      errors.push(`${prefix} has an unsupported category.`);
    }
    for (const field of ["title", "description"]) {
      if (typeof achievement[field] !== "string" || !achievement[field].trim()) {
        errors.push(`${prefix} must have a non-empty ${field}.`);
      }
    }

    const rule = achievement.rule;
    if (!rule || typeof rule !== "object" || Array.isArray(rule)) {
      errors.push(`${prefix} must have a completion rule.`);
      return;
    }
    if (rule.type === "works") {
      if (!Array.isArray(rule.workIds) || rule.workIds.length === 0) {
        errors.push(`${prefix} must reference at least one work.`);
        return;
      }
      const seenWorks = new Set();
      for (const workId of rule.workIds) {
        if (typeof workId !== "string" || !workIds.has(workId)) {
          errors.push(`${prefix} references an unknown work.`);
        }
        if (seenWorks.has(workId)) errors.push(`${prefix} contains a duplicate work reference.`);
        seenWorks.add(workId);
      }
    } else if (rule.type === "count") {
      if (!Number.isInteger(rule.threshold) || rule.threshold < 1) {
        errors.push(`${prefix} has an invalid threshold.`);
      }
      if (!Array.isArray(rule.eligibleWorkIds) || rule.eligibleWorkIds.length === 0) {
        errors.push(`${prefix} must declare its eligible work population.`);
        return;
      }
      const seenWorks = new Set();
      for (const workId of rule.eligibleWorkIds) {
        if (typeof workId !== "string" || !workIds.has(workId)) {
          errors.push(`${prefix} references an unknown eligible work.`);
        }
        if (seenWorks.has(workId)) errors.push(`${prefix} contains a duplicate eligible work reference.`);
        seenWorks.add(workId);
      }
      if (Number.isInteger(rule.threshold) && rule.threshold > rule.eligibleWorkIds.length) {
        errors.push(`${prefix} threshold exceeds its eligible population.`);
      }
    } else {
      errors.push(`${prefix} has an unsupported rule type.`);
    }
  });
  return errors;
}

const definitionErrors = validateAchievementDefinitions();
if (definitionErrors.length) {
  throw new Error(`Invalid achievement registry: ${definitionErrors.join(" ")}`);
}

/**
 * Return unlocked names and an aggregate locked count. Locked identities and
 * copy never cross this presentation boundary.
 */
export function getAchievementOverview(completedWorkIds = [], definitions = ACHIEVEMENTS, works = WORKS) {
  const errors = validateAchievementDefinitions(definitions, works);
  if (errors.length) throw new Error(`Invalid achievement definitions: ${errors.join(" ")}`);

  const completed = new Set(Array.isArray(completedWorkIds) ? completedWorkIds : []);
  const unlocked = [];
  let lockedCount = 0;

  for (const achievement of definitions) {
    const rule = achievement.rule;
    const requiredIds = rule.type === "works" ? rule.workIds : rule.eligibleWorkIds;
    const completedCount = requiredIds.reduce((count, id) => count + Number(completed.has(id)), 0);
    const requiredCount = rule.type === "works" ? requiredIds.length : rule.threshold;
    const isUnlocked = rule.type === "works"
      ? completedCount === requiredCount
      : completedCount >= requiredCount;

    if (isUnlocked) {
      unlocked.push({ id: achievement.id, title: achievement.title, category: achievement.category, description: achievement.description });
    } else {
      lockedCount += 1;
    }
  }

  return { unlocked, unlockedCount: unlocked.length, lockedCount };
}


/**
 * Return only achievements newly earned by a deliberate progress change.
 * This lets initial loads and syncs remain quiet while preserving retroactive
 * achievement calculation everywhere else.
 */
export function getNewlyUnlockedAchievements(previousCompletedWorkIds = [], completedWorkIds = []) {
  const previouslyUnlockedIds = new Set(
    getAchievementOverview(previousCompletedWorkIds).unlocked.map(({ id }) => id),
  );
  return getAchievementOverview(completedWorkIds).unlocked
    .filter(({ id }) => !previouslyUnlockedIds.has(id));
}
