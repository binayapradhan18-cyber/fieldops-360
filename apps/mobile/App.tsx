import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { APP_NAME, TASK_STATUSES } from '@fieldops/shared';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{APP_NAME} Mobile</Text>
      <Text>Task statuses from the shared package:</Text>
      {TASK_STATUSES.map((status) => (
        <Text key={status}>{status}</Text>
      ))}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
});
