const CID = '1c471735c5e94747893708ade9fb2b77';
const CS = '21e0de860c06447cb6ae52d6004cefc5';

let tok = null, tokExp = 0;

async function getToken() {
  if (tok && Date.now() < tokExp) return tok;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + btoa(CID + ':' + CS),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  const d = await res.json();
  if (d.error) throw new Error(d.error_description || d.error);
  tok = d.access_token;
  tokExp = Date.now() + (d.expires_in - 60) * 1000;
  return tok;
}

export default async (req) => {
  const url = new URL(req.url);
  const spotifyPath = url.searchParams.get('path');
  if (!spotifyPath) return new Response('Missing path', { status: 400 });

  try {
    const token = await getToken();
    const spotifyUrl = 'https://api.spotify.com/v1' + spotifyPath;
    const res = await fetch(spotifyUrl, {
      headers: { Authorization: 'Bearer ' + token }
    });
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const config = { path: '/api/spotify' };
