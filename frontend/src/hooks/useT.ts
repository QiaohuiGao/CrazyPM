import { useRegionStore } from '@/store/region';
import { getDictionary } from '@/lib/i18n/dictionaries';

export function useT() {
  const region = useRegionStore((s) => s.region);
  return getDictionary(region);
}
