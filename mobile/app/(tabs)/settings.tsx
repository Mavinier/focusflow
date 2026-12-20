import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import * as DocumentPicker from 'expo-document-picker'
import * as FileSystem from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'

import { AppScreen } from '../../src/components/AppScreen'
import { SurfaceCard } from '../../src/components/SurfaceCard'
import { repositories } from '../../src/db/repositories'
import { colors, radii, spacing, typography } from '../../src/theme/tokens'
import {
  getNotificationPermission,
  refreshLocalReminders,
  requestNotificationPermission,
  type NotificationPermission,
} from '../../src/services/notifications'

function SettingRow({
  disabled = false,
  description,
  label,
  value,
  onValueChange,
}: {
  disabled?: boolean
  description: string
  label: string
  value: boolean
  onValueChange: (value: boolean) => void
}) {
  return (
    <View style={[styles.settingRow, disabled && styles.disabledRow]}>
      <View style={styles.settingCopy}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        disabled={disabled}
        onValueChange={onValueChange}
        thumbColor={value ? colors.accent : colors.textMuted}
        trackColor={{ false: colors.surfaceRaised, true: colors.accentPressed }}
        value={value}
      />
    </View>
  )
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState(() => repositories.appSettings.get())
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('undetermined')
  const [scheduledReminderCount, setScheduledReminderCount] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [isDataBusy, setIsDataBusy] = useState(false)

  useFocusEffect(
    useCallback(() => {
      let active = true
      try {
        setSettings(repositories.appSettings.get())
        setError(null)
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load settings.')
      }
      void getNotificationPermission().then((permission) => {
        if (active) setNotificationPermission(permission)
      }).catch(() => {
        if (active) setNotificationPermission('undetermined')
      })
      return () => {
        active = false
      }
    }, []),
  )

  function updateSetting<Key extends keyof NonNullable<typeof settings>>(
    key: Key,
    value: NonNullable<typeof settings>[Key],
  ) {
    setSettings((current) => current ? { ...current, [key]: value } : current)
    setMessage(null)
  }

  async function saveSettings() {
    if (!settings) return
    setIsSaving(true)
    try {
      const updated = repositories.appSettings.update({
        displayName: settings.displayName.trim() || 'FocusFlow',
        defaultWeeklyTargetMinutes: Math.min(
          10080,
          Math.max(30, settings.defaultWeeklyTargetMinutes),
        ),
        weeklyEntertainmentAllowanceMinutes: Math.min(
          10080,
          Math.max(0, settings.weeklyEntertainmentAllowanceMinutes),
        ),
        weekStartsOn: settings.weekStartsOn,
        theme: settings.theme,
        notificationsEnabled: settings.notificationsEnabled,
        goalNotificationsEnabled: settings.goalNotificationsEnabled,
        streakNotificationsEnabled: settings.streakNotificationsEnabled,
        inactivityNotificationsEnabled: settings.inactivityNotificationsEnabled,
        inactivityThresholdDays: Math.min(30, Math.max(1, settings.inactivityThresholdDays)),
      })
      setSettings(updated)
      const reminderResult = await refreshLocalReminders()
      setNotificationPermission(reminderResult.permission)
      setScheduledReminderCount(reminderResult.scheduledCount)
      setMessage(
        reminderResult.scheduledCount
          ? `Preferences saved · ${reminderResult.scheduledCount} local reminder${reminderResult.scheduledCount === 1 ? '' : 's'} scheduled.`
          : 'Preferences saved.',
      )
      setError(null)
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save settings.')
    } finally {
      setIsSaving(false)
    }
  }

  async function enableLocalReminders() {
    if (!settings) return
    setIsSaving(true)
    try {
      const permission = await requestNotificationPermission()
      setNotificationPermission(permission)
      if (permission !== 'granted') {
        setError('Notification permission is not enabled. Allow it in iPhone Settings to receive reminders.')
        return
      }

      const updated = repositories.appSettings.update({ notificationsEnabled: 1 })
      setSettings(updated)
      const reminderResult = await refreshLocalReminders()
      setScheduledReminderCount(reminderResult.scheduledCount)
      setMessage(`${reminderResult.scheduledCount} local reminder${reminderResult.scheduledCount === 1 ? '' : 's'} scheduled.`)
      setError(null)
    } catch (notificationError: unknown) {
      setError(notificationError instanceof Error ? notificationError.message : 'Unable to enable notifications.')
    } finally {
      setIsSaving(false)
    }
  }

  async function createBackup() {
    const fileName = `focusflow-backup-${new Date().toISOString().slice(0, 10)}.json`
    const uri = `${FileSystem.cacheDirectory}${fileName}`
    await FileSystem.writeAsStringAsync(uri, JSON.stringify(repositories.data.export(), null, 2), {
      encoding: FileSystem.EncodingType.UTF8,
    })

    const canShare = await Sharing.isAvailableAsync()
    if (canShare) {
      await Sharing.shareAsync(uri, {
        dialogTitle: 'Export FocusFlow backup',
        mimeType: 'application/json',
        UTI: 'public.json',
      })
    }

    return { canShare, uri }
  }

  async function exportData() {
    setIsDataBusy(true)
    try {
      const backup = await createBackup()
      if (backup.canShare) {
        setMessage('Backup ready to save or share.')
      } else {
        setMessage(`Backup saved at ${backup.uri}`)
      }
      setError(null)
    } catch (exportError: unknown) {
      setError(exportError instanceof Error ? exportError.message : 'Unable to export your data.')
    } finally {
      setIsDataBusy(false)
    }
  }

  function requestClearAllData() {
    Alert.alert(
      'Clear all activity data?',
      'This removes sessions, notes, goals, notifications, and custom activity areas. Your preferences stay saved and the default areas are restored.',
      [
        { style: 'cancel', text: 'Cancel' },
        {
          onPress: () => { void clearAllActivityData(true) },
          text: 'Save backup first',
        },
        {
          onPress: () => { void clearAllActivityData(false) },
          style: 'destructive',
          text: 'Clear without backup',
        },
      ],
    )
  }

  async function clearAllActivityData(saveBackup: boolean) {
    setIsDataBusy(true)
    try {
      if (saveBackup) await createBackup()
      repositories.data.resetActivityData()
      const reminderResult = await refreshLocalReminders()
      setNotificationPermission(reminderResult.permission)
      setScheduledReminderCount(reminderResult.scheduledCount)
      setMessage(
        saveBackup
          ? 'Backup exported and activity data cleared.'
          : 'Activity data cleared. Your preferences were kept.',
      )
      setError(null)
    } catch (clearError: unknown) {
      setError(clearError instanceof Error ? clearError.message : 'Unable to clear activity data.')
    } finally {
      setIsDataBusy(false)
    }
  }

  async function importData() {
    setIsDataBusy(true)
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        type: 'application/json',
      })
      if (result.canceled || !result.assets[0]?.uri) return

      const contents = await FileSystem.readAsStringAsync(result.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      })
      Alert.alert(
        'Replace local data?',
        'Importing a backup replaces the activity history, goals, areas, and settings currently on this phone.',
        [
          { style: 'cancel', text: 'Cancel' },
          {
            onPress: () => {
              void completeImport(contents)
            },
            style: 'destructive',
            text: 'Import backup',
          },
        ],
      )
    } catch (importError: unknown) {
      setError(importError instanceof Error ? importError.message : 'Unable to read that backup file.')
    } finally {
      setIsDataBusy(false)
    }
  }

  async function completeImport(contents: string) {
    setIsDataBusy(true)
    try {
      repositories.data.replace(JSON.parse(contents) as unknown)
      setSettings(repositories.appSettings.get())
      const reminderResult = await refreshLocalReminders()
      setNotificationPermission(reminderResult.permission)
      setScheduledReminderCount(reminderResult.scheduledCount)
      setMessage('Backup imported successfully.')
      setError(null)
    } catch (importError: unknown) {
      setError(importError instanceof Error ? importError.message : 'That backup could not be imported.')
    } finally {
      setIsDataBusy(false)
    }
  }

  return (
    <AppScreen
      subtitle="Preferences and local activity-area controls"
      title="Settings"
    >
      {message ? <Text style={styles.messageText}>{message}</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {settings ? (
        <SurfaceCard title="Workspace defaults">
          <Text style={styles.fieldLabel}>Display name</Text>
          <TextInput
            maxLength={80}
            onChangeText={(value) => updateSetting('displayName', value)}
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
            value={settings.displayName}
          />
          <Text style={styles.fieldLabel}>Default weekly focus (hours)</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={(value) => updateSetting(
              'defaultWeeklyTargetMinutes',
              Math.min(10080, Math.max(0, Math.round((Number(value) || 0) * 60))),
            )}
            style={styles.input}
            value={String(settings.defaultWeeklyTargetMinutes / 60)}
          />
          <Text style={styles.fieldLabel}>Weekly not-focused allowance (hours)</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={(value) => updateSetting(
              'weeklyEntertainmentAllowanceMinutes',
              Math.min(10080, Math.max(0, Math.round((Number(value) || 0) * 60))),
            )}
            style={styles.input}
            value={String(settings.weeklyEntertainmentAllowanceMinutes / 60)}
          />
          <Text style={styles.settingDescription}>
            Not-focused time within this allowance does not increase the focus requirement.
          </Text>
          <SettingRow
            description="Allow optional reminders from FocusFlow."
            label="Local notifications"
            onValueChange={(value) => updateSetting('notificationsEnabled', value ? 1 : 0)}
            value={Boolean(settings.notificationsEnabled)}
          />
          <View style={styles.divider} />
          <SettingRow
            description="Get a reminder when your weekly goal needs attention."
            disabled={!settings.notificationsEnabled}
            label="Goal reminders"
            onValueChange={(value) => updateSetting('goalNotificationsEnabled', value ? 1 : 0)}
            value={Boolean(settings.goalNotificationsEnabled)}
          />
          <View style={styles.divider} />
          <SettingRow
            description="Celebrate consecutive active-day milestones."
            disabled={!settings.notificationsEnabled}
            label="Streak milestones"
            onValueChange={(value) => updateSetting('streakNotificationsEnabled', value ? 1 : 0)}
            value={Boolean(settings.streakNotificationsEnabled)}
          />
          <View style={styles.divider} />
          <SettingRow
            description="Remind you after several days without a focus session."
            disabled={!settings.notificationsEnabled}
            label="Inactivity reminders"
            onValueChange={(value) => updateSetting('inactivityNotificationsEnabled', value ? 1 : 0)}
            value={Boolean(settings.inactivityNotificationsEnabled)}
          />
          <View style={styles.thresholdRow}>
            <Text style={styles.settingDescription}>Remind me after</Text>
            <TextInput
              accessibilityLabel="Inactivity threshold in days"
              editable={Boolean(settings.notificationsEnabled && settings.inactivityNotificationsEnabled)}
              keyboardType="number-pad"
              maxLength={2}
              onChangeText={(value) => updateSetting('inactivityThresholdDays', Number(value) || 1)}
              style={styles.thresholdInput}
              value={String(settings.inactivityThresholdDays)}
            />
            <Text style={styles.settingDescription}>days</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => { void saveSettings() }}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>{isSaving ? 'Saving…' : 'Save preferences'}</Text>
          </Pressable>
        </SurfaceCard>
      ) : null}

      <SurfaceCard
        description="Review the latest FocusFlow features and fixes."
        title="What's new"
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('../whats-new')}
          style={({ pressed }) => [styles.changelogRow, pressed && styles.pressed]}
        >
          <View style={styles.settingCopy}>
            <Text style={styles.settingLabel}>Release notes</Text>
            <Text style={styles.settingDescription}>See the full update history.</Text>
          </View>
          <Ionicons color={colors.accent} name="chevron-forward" size={18} />
        </Pressable>
      </SurfaceCard>

      <SurfaceCard
        description="Manage names, types, colors, offsets, and archived areas on their own page."
        title="Activity areas"
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('../activity-areas')}
          style={({ pressed }) => [styles.changelogRow, pressed && styles.pressed]}
        >
          <View style={styles.settingCopy}>
            <Text style={styles.settingLabel}>Manage activity areas</Text>
            <Text style={styles.settingDescription}>Open the dedicated activity-area page.</Text>
          </View>
          <Ionicons color={colors.accent} name="chevron-forward" size={18} />
        </Pressable>
      </SurfaceCard>

      <SurfaceCard title="Notifications">
        <Text style={styles.body}>
          Reminders are scheduled on this phone and never sent through a server.
        </Text>
        <View style={styles.notificationStatus}>
          <Text style={styles.sectionLabel}>System permission</Text>
          <Text style={styles.notificationPermission}>{permissionLabel(notificationPermission)}</Text>
        </View>
        <Text style={styles.body}>
          {scheduledReminderCount
            ? `${scheduledReminderCount} reminder${scheduledReminderCount === 1 ? '' : 's'} currently scheduled.`
            : 'Save your preferences or enable reminders to schedule local nudges.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={() => { void enableLocalReminders() }}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryButtonText}>
            {notificationPermission === 'granted' ? 'Refresh local reminders' : 'Allow local reminders'}
          </Text>
        </Pressable>
      </SurfaceCard>

      <SurfaceCard
        description="Backups are compatible with FocusFlow web exports and stay under your control."
        title="Data"
      >
        <Text style={styles.body}>
          Export a JSON backup to Files or another app. Importing replaces the local database after confirmation.
        </Text>
        <View style={styles.dataActions}>
          <Pressable
            accessibilityRole="button"
            disabled={isDataBusy}
            onPress={() => { void exportData() }}
            style={({ pressed }) => [styles.secondaryButton, styles.dataButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>{isDataBusy ? 'Working…' : 'Export JSON backup'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isDataBusy}
            onPress={() => { void importData() }}
            style={({ pressed }) => [styles.secondaryButton, styles.dataButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>Import JSON backup</Text>
          </Pressable>
        </View>
        <View style={styles.divider} />
        <Pressable
          accessibilityRole="button"
          disabled={isDataBusy}
          onPress={requestClearAllData}
          style={({ pressed }) => [styles.clearDataButton, pressed && styles.clearDataButtonPressed]}
        >
          <Text style={styles.clearDataButtonText}>Clear all activity data</Text>
        </Pressable>
        <Text style={styles.clearDataHint}>
          This does not delete your preferences. You will be asked whether to export a backup first.
        </Text>
      </SurfaceCard>

      <View style={styles.version}>
        <Text style={styles.versionText}>FocusFlow Mobile · local-first</Text>
      </View>
    </AppScreen>
  )
}

function permissionLabel(permission: NotificationPermission) {
  if (permission === 'granted') return 'Allowed'
  if (permission === 'denied') return 'Not allowed'
  return 'Not requested'
}

const styles = StyleSheet.create({
  settingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  disabledRow: {
    opacity: 0.55,
  },
  settingCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  settingLabel: {
    ...typography.label,
    color: colors.text,
  },
  settingDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  changelogRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 58,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  thresholdRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  thresholdInput: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    color: colors.text,
    minWidth: 54,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textSubtle,
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  messageText: {
    ...typography.label,
    color: colors.success,
  },
  errorText: {
    ...typography.label,
    color: colors.danger,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.textSubtle,
  },
  notificationStatus: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  notificationPermission: {
    ...typography.label,
    color: colors.success,
  },
  dataActions: {
    gap: spacing.sm,
  },
  dataButton: {
    flex: 1,
  },
  clearDataButton: {
    alignItems: 'center',
    borderColor: colors.danger,
    borderRadius: radii.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
  },
  clearDataButtonPressed: {
    backgroundColor: 'rgba(255, 158, 170, 0.08)',
  },
  clearDataButtonText: {
    ...typography.label,
    color: colors.danger,
  },
  clearDataHint: {
    ...typography.label,
    color: colors.textSubtle,
  },
  divider: {
    backgroundColor: colors.border,
    height: 1,
  },
  secondaryButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.label,
    color: colors.accent,
  },
  pressed: {
    backgroundColor: colors.surfaceRaised,
  },
  version: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  versionText: {
    ...typography.label,
    color: colors.textSubtle,
  },
})
