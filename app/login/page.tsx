import { login } from "../actions";
export default async function Login({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  const { bad } = await searchParams;
  return (
    <form action={login} className="card">
      <h1>GymDue</h1>
      <p className="mute">Never miss a membership renewal.</p>
      <label>Owner password<input name="password" type="password" required /></label>
      {bad && <p className="error">Wrong password.</p>}
      <p><button>Sign in</button></p>
    </form>
  );
}
