import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { ACTIVITY_COLOR_PALETTE } from '../data/activityColors'
import type { Activity } from '../db/schema'
import { colors, radii, spacing, typography } from '../theme/tokens'
import type { ActivityIconName, ActivityType } from '../types/tracker'

export type ActivityAreaFeedback = {
  message: string
  type: 'error' | 'success'
}

export const activityTypeOptions: { label: string; value: ActivityType }[] = [
  { label: 'Focus', value: 'focus' },
  { label: 'Entertainment', value: 'entertainment' },
]

const iconOptions: { label: string; value: ActivityIconName }[] = [
  { label: 'Code', value: 'code' },
  { label: 'Data', value: 'database' },
  { label: 'Book', value: 'book' },
  { label: 'Work', value: 'work' },
  { label: 'Notes', value: 'notes' },
  { label: 'Fitness', value: 'fitness' },
  { label: 'Design', value: 'design' },
  { label: 'Language', value: 'language' },
  { label: 'Music', value: 'music' },
  { label: 'Personal', value: 'personal' },
  { label: 'Study', value: 'study' },
]

export function ActivityAreaRow({
  activity,
  feedback,
  onChange,
  onSave,
  onToggleActive,
}: {
  activity: Activity
  feedback?: ActivityAreaFeedback
  onChange: (
    id: number,
    key: keyof Pick<Activity, 'name' | 'color' | 'icon' | 'activityType'>,
    value: string,
  ) => void
  onSave: (activity: Activity, offsetRatio: string) => void
  onToggleActive: (activity: Activity) => void
}) {
  const [offsetRatioInput, setOffsetRatioInput] = useState(String(activity.offsetRatio))

  return (
    <View style={[styles.areaRow, !activity.isActive && styles.archivedAreaRow]}>
      <View style={styles.areaHeading}>
        <View style={[styles.areaDot, { backgroundColor: activity.color }]} />
        <TextInput
          accessibilityLabel={`${activity.name} name`}
          onChangeText={(value) => onChange(activity.id, 'name', value)}
          style={styles.areaNameInput}
          value={activity.name}
        />
      </View>
      <View style={styles.choiceRow}>
        {iconOptions.map((option) => (
          <Pressable
            accessibilityLabel={`${activity.name} icon ${option.label}`}
            accessibilityRole="button"
            key={option.value}
            onPress={() => onChange(activity.id, 'icon', option.value)}
            style={[
              styles.smallChoice,
              activity.icon === option.value && styles.smallChoiceSelected,
            ]}
          >
            <Text style={styles.smallChoiceText}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      <ColorChoices
        onSelect={(color) => onChange(activity.id, 'color', color)}
        selectedColor={activity.color}
      />
      <View style={styles.choiceRow}>
        {activityTypeOptions.map((option) => (
          <Pressable
            accessibilityLabel={`${activity.name} type ${option.label}`}
            accessibilityRole="button"
            key={option.value}
            onPress={() => onChange(activity.id, 'activityType', option.value)}
            style={[
              styles.smallChoice,
              activity.activityType === option.value && styles.smallChoiceSelected,
            ]}
          >
            <Text style={styles.smallChoiceText}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      {activity.activityType === 'entertainment' ? (
        <View style={styles.ratioRow}>
          <Text style={styles.settingDescription}>Focus offset</Text>
          <TextInput
            accessibilityLabel={`${activity.name} focus offset ratio`}
            keyboardType="decimal-pad"
            onChangeText={setOffsetRatioInput}
            style={styles.ratioInput}
            value={offsetRatioInput}
          />
          <Text style={styles.settingDescription}>focus hours per entertainment hour</Text>
        </View>
      ) : null}
      <View style={styles.areaActions}>
        <Pressable
          accessibilityLabel={`Save ${activity.name}`}
          accessibilityRole="button"
          onPress={() => onSave(activity, offsetRatioInput)}
          style={styles.saveAreaButton}
        >
          <Text style={styles.saveAreaText}>Save area</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`${activity.isActive ? 'Archive' : 'Restore'} ${activity.name}`}
          accessibilityRole="button"
          onPress={() => onToggleActive(activity)}
          style={styles.archiveAreaButton}
        >
          <Text style={styles.archiveAreaText}>
            {activity.isActive ? 'Archive area' : 'Restore area'}
          </Text>
        </Pressable>
      </View>
      {feedback ? (
        <Text style={feedback.type === 'error' ? styles.errorText : styles.messageText}>
          {feedback.message}
        </Text>
      ) : null}
    </View>
  )
}

export function ColorChoices({
  onSelect,
  selectedColor,
}: {
  onSelect: (color: string) => void
  selectedColor: string
}) {
  return (
    <View style={styles.colorChoices}>
      {ACTIVITY_COLOR_PALETTE.map((color) => (
        <Pressable
          accessibilityLabel={`Color ${color}`}
          accessibilityRole="button"
          key={color}
          onPress={() => onSelect(color)}
          style={[
            styles.colorChoice,
            { backgroundColor: color },
            selectedColor === color && styles.selectedColorChoice,
          ]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  areaRow: {
    gap: spacing.md,
  },
  archivedAreaRow: {
    opacity: 0.58,
  },
  areaActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  areaHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  areaDot: {
    borderRadius: radii.pill,
    height: 12,
    width: 12,
  },
  areaNameInput: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    color: colors.text,
    flex: 1,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    textAlign: 'left',
    textAlignVertical: 'center',
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  ratioRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  ratioInput: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    color: colors.text,
    minWidth: 58,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
  smallChoice: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  smallChoiceSelected: {
    borderColor: colors.accent,
  },
  smallChoiceText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  colorChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorChoice: {
    borderColor: 'transparent',
    borderRadius: radii.pill,
    borderWidth: 2,
    height: 24,
    width: 24,
  },
  selectedColorChoice: {
    borderColor: colors.text,
  },
  saveAreaButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  saveAreaText: {
    ...typography.label,
    color: colors.accent,
  },
  archiveAreaButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  archiveAreaText: {
    ...typography.label,
    color: colors.warning,
  },
  settingDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  messageText: {
    ...typography.label,
    color: colors.success,
  },
  errorText: {
    ...typography.label,
    color: colors.danger,
  },
})
