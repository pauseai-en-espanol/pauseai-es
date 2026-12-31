/** The sections of "Personalizar" (components/Personalise.tsx). */
export type SectionId = 'logo' | 'text' | 'textColour' | 'textLanguage' | 'web';

/** A section's id on the page, to bring it into view. */
export const sectionDomId = (id: SectionId) => `personalise-${id}`;
