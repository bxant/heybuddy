import { Redirect, useLocalSearchParams, useNavigation } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { ProfileForm } from '@/components/profile-form';
import { Screen } from '@/components/screen';
import { UI } from '@/constants/theme';
import { goBack } from '@/lib/nav';
import { useAppState } from '@/state/app-state';

export default function EditProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { profiles, profileActions } = useAppState();
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return <Redirect href="/profiles" />;

  return (
    <Screen title="Edit profile" actions={<BackButton />}>
      <View style={styles.panel}>
        <ProfileForm
          start={profile}
          submitLabel="✓ Save changes"
          onCancel={goBack}
          onSubmit={async (info) => {
            await profileActions.edit(profile.id, info);
            if (navigation.isFocused()) goBack();
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: UI.board, borderRadius: 20, padding: 20 },
});
