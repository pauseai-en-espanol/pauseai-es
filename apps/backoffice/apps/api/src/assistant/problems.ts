import type { ContentProblem } from '@backoffice/domain/content';

const describeProblem = (problem: ContentProblem): string => {
  switch (problem.kind) {
    case 'html':
      return 'HTML is not allowed: write it in Markdown, or leave it out';
    case 'image':
      return 'an image is one of list_images, written ![what is seen in it](imagen:<id>)';
    case 'imageHere':
      return "there are no images here: one goes in a page's body, or in a doubt's long answer";
    case 'unknownBlock':
      return `there is no block called "${problem.name}": use only the ones in this server's instructions`;
    case 'blockForm':
      return (
        `the block "${problem.name}" is written the wrong way: "recuadro", "cita" and "escena" open with ::: and ` +
        'close with :::, and the others are a single line that starts with ::'
      );
    case 'blockHere':
      return `there are no blocks here: "${problem.name}" goes in a page's body, or in a doubt's long answer`;
    case 'blockWithin':
      return `"${problem.name}" goes only within "${problem.other}"`;
    case 'blockHolds':
      return `"${problem.name}" has from 1 to ${problem.most} lines of "${problem.other}" in it, and nothing else`;
    case 'blockAttribute':
      return `the block "${problem.name}" has a wrong or missing "${problem.attribute}"`;
  }
};

/** A body's problems, a line each, for the assistant to put right. */
export const describeProblems = (problems: readonly ContentProblem[]): string =>
  problems.map((problem) => `- Line ${problem.line}: ${describeProblem(problem)}.`).join('\n');
