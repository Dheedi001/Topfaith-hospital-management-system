// Provide admin/admin and doctor/doctor credentials for login

export async function GET() {
  const users = [
    { username: "admin", password: "admin", role: "admin" },
    { username: "doctor", password: "doctor", role: "doctor" }
  ];
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}
