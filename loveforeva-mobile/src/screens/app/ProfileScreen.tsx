import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store';
import { logout } from '../../redux/slices/authSlice';

const ProfileScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const { couple } = useSelector((state: RootState) => state.couple);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [shareActivity, setShareActivity] = useState(true);

  const handleLogout = async () => {
    dispatch(logout());
  };

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      handleLogout();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Couple Info */}
        {couple && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💕 Our Relationship</Text>
            <View style={styles.coupleInfoCard}>
              <View style={styles.coupleHeader}>
                <View>
                  <Text style={styles.coupleLabel}>Together Since</Text>
                  <Text style={styles.coupleValue}>
                    {couple.first_date ? new Date(couple.first_date).toLocaleDateString() : 'N/A'}
                  </Text>
                </View>
                <View style={styles.coupleStats}>
                  <View style={styles.coupleStatItem}>
                    <Text style={styles.coupleStatNumber}>{couple.days_together || 0}</Text>
                    <Text style={styles.coupleStatLabel}>Days</Text>
                  </View>
                  <View style={styles.coupleStatItem}>
                    <Text style={styles.coupleStatNumber}>{couple.years_together || 0}</Text>
                    <Text style={styles.coupleStatLabel}>Years</Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity style={styles.coupleAction}>
                <Text style={styles.coupleActionText}>View Couple Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Account</Text>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Edit Profile</Text>
              <Text style={styles.settingDescription}>Name, photo, bio</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Security</Text>
              <Text style={styles.settingDescription}>Password, 2FA</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Privacy</Text>
              <Text style={styles.settingDescription}>Data, visibility</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notifications</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDescription}>Reminders & updates</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#d1d5db', true: '#fce7f3' }}
              thumbColor={notificationsEnabled ? '#ec4899' : '#9ca3af'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Email Notifications</Text>
              <Text style={styles.settingDescription}>Daily digest, special events</Text>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={setEmailNotifications}
              trackColor={{ false: '#d1d5db', true: '#fce7f3' }}
              thumbColor={emailNotifications ? '#ec4899' : '#9ca3af'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Share Activity</Text>
              <Text style={styles.settingDescription}>Let partner see actions</Text>
            </View>
            <Switch
              value={shareActivity}
              onValueChange={setShareActivity}
              trackColor={{ false: '#d1d5db', true: '#fce7f3' }}
              thumbColor={shareActivity ? '#ec4899' : '#9ca3af'}
            />
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>About LoveForeva</Text>
              <Text style={styles.settingDescription}>App info & version</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Help & Support</Text>
              <Text style={styles.settingDescription}>FAQ, contact support</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Terms & Privacy</Text>
              <Text style={styles.settingDescription}>Legal documents</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.dangerButton}>
            <Text style={styles.dangerButtonText}>Delete Account</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fce7f3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  email: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  editButtonText: {
    color: '#1f2937',
    fontWeight: '600',
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  coupleInfoCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  coupleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  coupleLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  coupleValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  coupleStats: {
    flexDirection: 'row',
    gap: 16,
  },
  coupleStatItem: {
    alignItems: 'center',
  },
  coupleStatNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ec4899',
  },
  coupleStatLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  coupleAction: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#ec4899',
    borderRadius: 8,
    alignItems: 'center',
  },
  coupleActionText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  settingDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  arrow: {
    fontSize: 18,
    color: '#d1d5db',
  },
  logoutButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    marginBottom: 12,
  },
  logoutButtonText: {
    color: '#1f2937',
    fontWeight: '600',
    fontSize: 16,
  },
  dangerButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    marginBottom: 12,
  },
  dangerButtonText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 16,
  },
  spacer: {
    height: 20,
  },
});

export default ProfileScreen;
