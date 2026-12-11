import type {
  CodeBlueprint,
  ConceptLesson,
  Difficulty,
  EverydayAnalogy,
  LessonSection,
  SimulatorId,
  VisualTechniqueCard,
} from '@/types/course';
import type { LabActivity } from './labActivity';

interface LessonInput<Id extends SimulatorId> {
  id: Id;
  title: string;
  subtitle: string;
  intuition: string;
  model: string;
  terms: Record<string, string>;
  takeaways: string[];
  deepDive: [title: string, explanation: string, example: string];
  extraSections?: LessonSection[];
  prediction: [prompt: string, choices: string[], correct: number, why: string];
  approaches: [approach: string, pros: string, cons: string, bestFor: string][];
  cases: [field: string, system: string, detail: string][];
  questions: [prompt: string, answer: string, distractor: string, distractor: string, why: string][];
  code?: CodeBlueprint;
  codeBlueprints?: CodeBlueprint[];
  analogy?: EverydayAnalogy;
  visualTechniques?: VisualTechniqueCard[];
  feynmanPrompt?: string;
}

export function lessonFactory<Id extends SimulatorId>(activities: Record<Id, LabActivity>, tag: string) {
  return function lesson(moduleId: string, order: number, difficulty: Difficulty, input: LessonInput<Id>): ConceptLesson {
    const lab = activities[input.id];
    const [question, options, correctIndex, reveal] = input.prediction;
    const [title, explanation, example] = input.deepDive;
    return {
      id: input.id, slug: input.id, simulatorId: input.id, moduleId, order, difficulty,
      estimatedMinutes: difficulty === 'Foundational' ? 9 : difficulty === 'Intermediate' ? 12 : 15,
      title: input.title, subtitle: input.subtitle, beginnerSummary: input.intuition, mentalModel: input.model,
      keyTakeaways: input.takeaways, glossary: input.terms, tags: [...new Set([tag, ...Object.keys(input.terms)])],
      predictPrompt: { question, options, correctIndex, reveal },
      everydayAnalogy: input.analogy,
      feynmanPrompt: input.feynmanPrompt,
      experiments: lab.scenarios.map((s, i) => ({
        id: input.id + '-exp-' + (i + 1), title: s.label,
        instruction: 'Choose “' + s.label + '” and set “' + lab.control + '” to ' + s.target + '.',
        observation: s.observation,
      })),
      sections: [
        { id: input.id + '-details', title, paragraphs: [explanation, example] },
        ...(input.extraSections ?? []),
      ],
      codeBlueprint: input.code,
      codeBlueprints: input.codeBlueprints,
      visualTechniques: input.visualTechniques,
      tradeOffs: input.approaches.map(([approach, pros, cons, bestFor]) => ({ approach, pros, cons, bestFor })),
      productionCases: input.cases.map(([company, system, detail]) => ({ company, system, detail })),
      quiz: input.questions.map(([prompt, answer, other, last, why], i) => {
        const correct = (order + i) % 3;
        const choices = [other, last];
        choices.splice(correct, 0, answer);
        return { id: 'q' + (i + 1), prompt, options: choices, correctIndex: correct, explanation: why };
      }),
    };
  };
}
