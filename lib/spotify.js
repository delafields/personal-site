const client_id = process.env.SPOTIFY_CLIENT_ID
const client_secret = process.env.SPOTIFY_CLIENT_SECRET
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN

const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64')
const RECENTLY_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/recently-played?limit=50`
const TOP_TRACKS_ENDPOINT = `https://api.spotify.com/v1/me/top/tracks`
const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`

// Get a new refresh token with scripts/spotify-token.mjs. See CLAUDE.md.

const getAccessToken = async () => {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // invalid_grant: the refresh token expired (6 months). See CLAUDE.md.
      throw new Error(`Spotify token refresh failed: ${response.status} ${data.error} ${data.error_description || ''}`);
    }

    return data;
  };

export const getRecentlyPlaying = async () => {
    const { access_token } = await getAccessToken();
    // console.log("access_token", access_token);

    return fetch(RECENTLY_PLAYING_ENDPOINT, {
        headers: {
          Authorization: `Bearer ${access_token}`
        }
    });
};

export const getTopTracks = async () => {
    const { access_token } = await getAccessToken();

    return fetch(TOP_TRACKS_ENDPOINT, {
        headers: {
          Authorization: `Bearer ${access_token}`
        }
    });
};