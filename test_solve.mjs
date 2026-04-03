async function test() {
  const req = await fetch('http://localhost:3000/api/admin/solve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ report_ids: ['some-fake-uuid'] })
  });
  console.log('Status:', req.status);
  const text = await req.text();
  console.log('Response:', text);
}
test();
