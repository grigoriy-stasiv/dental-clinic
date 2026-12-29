import { paths, type IconName } from '@/lib/icons';
export default function Icon({name}:{name:IconName}) {
 return <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{__html:paths[name]}} />;
}
