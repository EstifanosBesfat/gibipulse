import fs from 'fs';
async function test() {
  const req = await fetch('http://localhost:3000/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({text: 'hello'})
  });
  console.log('Status:', req.status);
  const text = await req.text();
  fs.writeFileSync('error_output.html', text);
  console.log('Saved error to error_output.html');
}
test();
