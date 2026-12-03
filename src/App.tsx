import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { TextInput } from '@/components/TextInput';

function App() {
  return (
    <main style={{ maxWidth: 480, margin: '48px auto', padding: 24 }}>
      <FormField label="First name">
        {(props) => <TextInput {...props} placeholder="John" />}
      </FormField>

      <FormField label="Corporation number" error="Invalid corporation number">
        {(props) => <TextInput {...props} />}
      </FormField>

      <Button>Submit</Button>
    </main>
  );
}

export default App;
