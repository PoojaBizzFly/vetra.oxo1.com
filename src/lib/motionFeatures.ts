// Full animation feature set (layout animations, gestures, exit animations), loaded after first paint
// so the framer-motion core on the critical path stays small. See LazyMotion in Providers.tsx.
import { domMax } from 'framer-motion';
export default domMax;
