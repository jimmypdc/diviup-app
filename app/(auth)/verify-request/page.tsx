export default function VerifyRequest() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Check your inbox</h1>
      <p className="mt-2 text-slate-600">
        We’ve sent a sign-in link. It expires in 15 minutes.
      </p>
      <p className="mt-2 text-slate-600">
        In development, open Mailhog at{" "}
        <a className="underline" href="http://localhost:8025">
          http://localhost:8025
        </a>.
      </p>
    </div>
  );
}
