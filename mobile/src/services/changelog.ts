import AsyncStorage from '@react-native-async-storage/async-storage'

const LAST_SEEN_VERSION_KEY = '@focusflow/changelog-last-seen-version'

export async function hasSeenChangelog(version: string) {
  return (await AsyncStorage.getItem(LAST_SEEN_VERSION_KEY)) === version
}

export function markChangelogSeen(version: string) {
  return AsyncStorage.setItem(LAST_SEEN_VERSION_KEY, version)
}
