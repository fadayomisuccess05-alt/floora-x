export default function CheckEmailPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Account Created Successfully</h1>
      <p className="mt-4 text-ink/75">
        Your account has been created and your email has been verified. You can now <a href="/login" className="font-semibold text-navy hover:text-teal">log in</a> to Floora-X.
      </p>
      <p className="mt-6 text-sm text-navy/60">
        Welcome to the property marketplace! Start exploring properties, connecting with agents, or list your own property today.
      </p>
    </div>
  );
}