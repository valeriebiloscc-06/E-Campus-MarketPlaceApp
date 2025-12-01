import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { BackArrowIcon } from '../../components/Icons';
import { useAuth } from '../../services/authContext';

interface SettingsScreenProps {
  navigation: any;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { userProfile } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [biometric, setBiometric] = useState(false);

  // Check if user is admin (email ends with @admin)
  const isAdmin = userProfile?.email?.endsWith('@admin') ?? false;

  const settingsGroups = [
    {
      title: 'Notifications',
      settings: [
        {
          id: '1',
          label: 'Push Notifications',
          value: notifications,
          onToggle: setNotifications,
        },
        {
          id: '2',
          label: 'Email Updates',
          value: emailUpdates,
          onToggle: setEmailUpdates,
        },
      ],
    },
    {
      title: 'Display',
      settings: [
        {
          id: '3',
          label: 'Dark Mode',
          value: darkMode,
          onToggle: setDarkMode,
        },
      ],
    },
    {
      title: 'Security',
      settings: [
        {
          id: '4',
          label: 'Biometric Authentication',
          value: biometric,
          onToggle: setBiometric,
        },
      ],
    },
  ];

  const handleInfoPress = (title: string) => {
    Alert.alert(title, `${title} settings management coming soon!`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {settingsGroups.map((group, groupIndex) => (
          <View key={groupIndex} style={styles.settingGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            {group.settings.map((setting, index) => (
              <View
                key={setting.id}
                style={[
                  styles.settingItem,
                  index === group.settings.length - 1 && styles.lastItem,
                ]}
              >
                <Text style={styles.settingLabel}>{setting.label}</Text>
                <Switch
                  value={setting.value}
                  onValueChange={setting.onToggle}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.white}
                />
              </View>
            ))}
          </View>
        ))}

        <View style={styles.infosection}>
          <Text style={styles.groupTitle}>Other</Text>
          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleInfoPress('Privacy Policy')}
          >
            <Text style={styles.infoLabel}>Privacy Policy</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.infoItem, !isAdmin ? styles.lastItem : { borderBottomWidth: 0 }]}
            onPress={() => handleInfoPress('Terms & Conditions')}
          >
            <Text style={styles.infoLabel}>Terms & Conditions</Text>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity
              style={[styles.infoItem, styles.lastItem]}
              onPress={() => navigation.navigate('AdminProducts')}
            >
              <Text style={[styles.infoLabel, { color: colors.primary, fontWeight: '700' }]}>
                Admin Panel - Approve Products
              </Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>App Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: {
    padding: 24,
  },
  settingGroup: {
    marginBottom: 32,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  lastItem: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  infosection: {
    marginBottom: 32,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  arrow: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: 'bold',
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  versionText: {
    fontSize: 12,
    color: colors.textTertiary,
  },
});
