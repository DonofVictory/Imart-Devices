import { HomeSkeleton } from '@/components/skeletons/PageSkeletons';

/** Shown instantly while the home page (or any route without its own loading state) loads. */
export default function Loading() {
  return <HomeSkeleton />;
}
