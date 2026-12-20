import { Ionicons } from '@expo/vector-icons'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import type { ChangelogEntry } from '../data/changelog'
import { colors, radii, spacing, typography } from '../theme/tokens'

type ChangelogModalProps = {
  entry: ChangelogEntry
  onClose: () => void
  visible: boolean
}

export function ChangelogModal({
  entry,
  onClose,
  visible,
}: ChangelogModalProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <Pressable onPress={onClose} style={styles.backdrop}>
        <Pressable onPress={(event) => event.stopPropagation()} style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>What&apos;s new</Text>
              <Text style={styles.title}>FocusFlow updates</Text>
              <Text style={styles.version}>Version {entry.version}</Text>
            </View>
            <Pressable
              accessibilityLabel="Close changelog"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}
            >
              <Ionicons color={colors.textMuted} name="close" size={22} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {entry.sections.map((section) => (
              <View key={section.title} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <View key={item} style={styles.itemRow}>
                    <View style={styles.bullet} />
                    <Text style={styles.itemText}>{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(13, 17, 20, 0.78)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    maxHeight: '82%',
    overflow: 'hidden',
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: spacing.lg,
  },
  headerCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.label,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  version: {
    ...typography.label,
    color: colors.textMuted,
  },
  closeButton: {
    alignItems: 'center',
    borderRadius: radii.pill,
    height: 40,
    justifyContent: 'center',
    marginLeft: spacing.sm,
    width: 40,
  },
  closeButtonPressed: {
    backgroundColor: colors.surfaceRaised,
  },
  content: {
    gap: spacing.xl,
    padding: spacing.lg,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.textSubtle,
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
