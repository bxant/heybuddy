import { router } from 'expo-router';

/** Go back one screen; when there is no history (page opened directly on web), go to the home screen. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
