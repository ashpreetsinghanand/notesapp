import { useEffect } from 'react';
import { useRouter, Slot } from 'expo-router';
import { useAuth } from '../../../contexts/AuthContext';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

export default function AuthenticatedLayout() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return <Slot />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});