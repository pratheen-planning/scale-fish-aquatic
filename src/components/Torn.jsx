import { useRef } from 'react';
import { useTorn } from '../lib/motion.js';

export default function Torn({ as: Tag = 'section', className = '', children, ...rest }) {
  const ref = useRef(null);
  useTorn(ref);
  return <Tag ref={ref} className={'torn ' + className} {...rest}>{children}</Tag>;
}
