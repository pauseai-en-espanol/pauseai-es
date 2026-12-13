/**
 * Whether search engines may index this instance: not a preview, which runs next to the live site until the switch
 * (PLAN, phase 4). SITE_NOINDEX=true says so, read at run time: the same image serves both.
 */
export const indexable = (): boolean => process.env.SITE_NOINDEX !== 'true';
