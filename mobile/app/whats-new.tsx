import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { AppScreen } from '../src/components/AppScreen'
import { SurfaceCard } from '../src/components/SurfaceCard'
import { CHANGELOG_ENTRIES } from '../src/data/changelog'
import { colors, radii, spacing, typography } from '../src/theme/tokens'

const entries = Object.values(CHANGELOG_ENTRIES).sort((first, second) =>
  second.version.localeCompare(first.version, undefined, { numeric: true }),
)

export default function WhatsNewScreen() {
  return (
    <AppScreen
      subtitle="Features and fixes from recent FocusFlow updates."
      title="What's new"
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Ionicons color={colors.accent} name="arrow-back" size={18} />
        <Text style={styles.backButtonText}>Back to settings</Text>
      </Pressable>

      {entries.map((entry) => (
        <SurfaceCard key={entry.version}>
          <View style={styles.releaseHeader}>
            <Text style={styles.releaseVersion}>Version {entry.version}</Text>
          </View>
          <View style={styles.releaseSections}>
            {entry.sections.map((section) => (
              <View key={section.title} style={styles.releaseSection}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <View key={item} style={styles.itemRow}>
                    <View style={styles.bullet} />
                    <Text style={styles.itemText}>{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </SurfaceCard>
      ))}
    </AppScreen>
  )
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  backButtonText: {
    ...typography.label,
    color: colors.accent,
  },
  pressed: {
    backgroundColor: colors.surfaceRaised,
  },
  releaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  releaseVersion: {
    ...typography.title,
    color: colors.text,
  },
  releaseSections: {
    gap: spacing.xl,
  },
  releaseSection: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  itemRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bullet: {
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    height: 7,
    marginTop: 7,
    width: 7,
  },
  itemText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
})
