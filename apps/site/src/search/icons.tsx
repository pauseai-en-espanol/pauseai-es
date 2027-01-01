import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons/faMagnifyingGlass';
import { drawing } from '@pauseai-es/site-ui/drawing';
import { Icon } from '@pauseai-es/site-ui/Icon';

/** The search's own drawings. What they are is said beside them, in words. */
export const lens = <Icon drawing={drawing(faMagnifyingGlass)} height={18} />;
export const arrow = <Icon drawing={drawing(faArrowRight)} height={12} />;
