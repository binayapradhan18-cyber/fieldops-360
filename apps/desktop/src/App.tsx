import { APP_NAME, TASK_STATUSES } from '@fieldops/shared';

function App() {
  return (
    <main>
      <h1>{APP_NAME} Desktop</h1>
      <p>Task statuses from the shared package:</p>
      <ul>
        {TASK_STATUSES.map((status) => (
          <li key={status}>{status}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;
